// Price history from the source's daily archives (SCRUM-129), one day after another, oldest first.
// Every run replays all days, so a day filled later also corrects the days after it.

import type { Query } from "../jobs-db.ts";
import { matchPrices, type VariantPrice, type VariantToPrice } from "./match.ts";
import type { PriceRow } from "./source.ts";
import { createPgStore } from "./store.ts";

/** The first day TCGCSV has an archive for. */
export const FIRST_DAY = "2024-02-08";

/** Days in a row that may fail before the run stops: the source or the tool is not working. */
const MAX_FAILURES_IN_A_ROW = 3;

export type Archive = {
  /** Makes the day's archive available, downloading it only when it is not held. */
  fetch(date: string): Promise<"held" | "downloaded" | "missing">;
  read(date: string): Promise<PriceRow[]>;
};

export type BackfillStore = {
  listVariants(): Promise<VariantToPrice[]>;
  /** One day, one transaction. Returns the number of price points added. */
  writeDay(source: string, date: string, prices: VariantPrice[]): Promise<number>;
  /** Replaces one variant's history from the source. Returns the number of price points kept. */
  rebuild(source: string, variantId: number, prices: DayPrice[]): Promise<number>;
};

export type DayPrice = { date: string; priceUsd: number };

export type BackfillSummary = {
  processed: number;
  downloaded: number;
  missing: number;
  added: number;
  failures: { date: string; reason: string }[];
  /** True when the run gave up before the last day. */
  stopped: boolean;
};

export function createBackfillStore(query: Query): BackfillStore {
  return {
    listVariants: createPgStore(query).listVariants,
    async writeDay(source, date, prices) {
      const [row] = await query<{ added: unknown }>(
        "select public.backfill_prices($1, $2, $3::jsonb) as added",
        [source, date, JSON.stringify(prices.map(({ variantId, priceUsd }) => ({ variant_id: variantId, price: priceUsd })))],
      );
      if (typeof row?.added !== "number") throw new Error("backfill_prices returned an unexpected value");
      return row.added;
    },
    async rebuild(source, variantId, prices) {
      const [row] = await query<{ added: unknown }>(
        "select public.rebuild_price_history($1, $2, $3::jsonb) as added",
        [source, variantId, JSON.stringify(prices.map(({ date, priceUsd }) => ({ date, price: priceUsd })))],
      );
      if (typeof row?.added !== "number") throw new Error("rebuild_price_history returned an unexpected value");
      return row.added;
    },
  };
}

/** Every day from `from` to `to`, both included, as "YYYY-MM-DD". */
export function daysBetween(from: string, to: string): string[] {
  const days: string[] = [];
  for (let time = Date.parse(`${from}T00:00:00Z`); time <= Date.parse(`${to}T00:00:00Z`); time += 86_400_000) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }
  return days;
}

export async function runBackfill({
  dates,
  archive,
  store,
  log = () => {},
}: {
  dates: string[];
  archive: Archive;
  store: BackfillStore;
  log?: (line: string) => void;
}): Promise<BackfillSummary> {
  const summary: BackfillSummary = {
    processed: 0,
    downloaded: 0,
    missing: 0,
    added: 0,
    failures: [],
    stopped: false,
  };

  const variants = await store.listVariants();
  const wanted = new Set(variants.map((variant) => variant.tcgplayerProductId));
  if (variants.length === 0) throw new Error("the catalog has no variant to price");

  let failedInARow = 0;
  for (const [index, date] of dates.entries()) {
    try {
      const state = await archive.fetch(date);
      if (state === "missing") {
        summary.missing++;
        // The source answered, so earlier failures were not in a row with later ones.
        failedInARow = 0;
        continue;
      }
      if (state === "downloaded") summary.downloaded++;
      const rows = (await archive.read(date)).filter((row) => wanted.has(row.productId));
      const { prices } = matchPrices(variants, rows);
      summary.added += await store.writeDay("tcgcsv", date, prices);
      summary.processed++;
      failedInARow = 0;
    } catch (error) {
      summary.failures.push({ date, reason: error instanceof Error ? error.message : String(error) });
      if (++failedInARow >= MAX_FAILURES_IN_A_ROW) {
        summary.stopped = true;
        break;
      }
    }
    if ((index + 1) % 30 === 0) log(`${date}: ${index + 1} of ${dates.length} days, ${summary.added} points added`);
  }
  return summary;
}

export type RebuildSummary = {
  processed: number;
  downloaded: number;
  missing: number;
  /** Days the corrected product had a price. */
  pricedDays: number;
  /** Price points the variant now has from this source. */
  points: number;
};

/**
 * Replaces one variant's history, after its product ID was corrected (SCRUM-148). Every day is
 * read before anything is removed, and the first day that fails ends the run with nothing changed.
 */
export async function rebuildVariant({
  variantId,
  dates,
  archive,
  store,
  log = () => {},
}: {
  variantId: number;
  dates: string[];
  archive: Archive;
  store: BackfillStore;
  log?: (line: string) => void;
}): Promise<RebuildSummary> {
  const variant = (await store.listVariants()).find((candidate) => candidate.id === variantId);
  if (!variant) throw new Error(`variant ${variantId} is not a variant the price job prices`);
  if (variant.tcgplayerProductId === null) throw new Error(`variant ${variantId} has no TCGplayer product ID`);

  const summary: RebuildSummary = { processed: 0, downloaded: 0, missing: 0, pricedDays: 0, points: 0 };
  const prices: DayPrice[] = [];
  for (const [index, date] of dates.entries()) {
    try {
      const state = await archive.fetch(date);
      if (state === "missing") {
        summary.missing++;
      } else {
        if (state === "downloaded") summary.downloaded++;
        const rows = (await archive.read(date)).filter((row) => row.productId === variant.tcgplayerProductId);
        const [price] = matchPrices([variant], rows).prices;
        if (price) prices.push({ date, priceUsd: price.priceUsd });
        summary.processed++;
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`${date}: ${reason}. Nothing was changed.`);
    }
    if ((index + 1) % 30 === 0) log(`${date}: ${index + 1} of ${dates.length} days read`);
  }
  if (summary.processed === 0) throw new Error("no day has an archive. Nothing was changed.");

  summary.pricedDays = prices.length;
  summary.points = await store.rebuild("tcgcsv", variantId, prices);
  return summary;
}
