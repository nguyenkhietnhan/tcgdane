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
};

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
