// One run of the daily price job: read the variants, ask the source, match, write. A failure in
// one group or one batch does not stop the rest (spec FR-009); nothing is ever deleted.

import { matchPrices, type MatchSkips, type VariantToPrice } from "./match.ts";
import type { PriceGroup, PriceRow, PriceSource } from "./source.ts";
import type { PriceStore } from "./store.ts";

export type Failure = { what: string; reason: string };

export type Summary = {
  source: string;
  /** Null when the run failed before the source said it. */
  dataDate: string | null;
  /** Variants whose price was saved or confirmed. */
  priced: number;
  added: number;
  changed: number;
  unchanged: number;
  skipped: MatchSkips & { olderData: number };
  /** Groups that failed or were left out; their variants count as not at the source. */
  groupsNotLoaded: number;
  failures: Failure[];
};

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function runIngest({
  source,
  store,
  batchSize = 1000,
  fetchBudgetMs = 15 * 60_000,
  now = Date.now,
}: {
  source: PriceSource;
  store: PriceStore;
  batchSize?: number;
  /** After this long no more groups are asked for, so there is time left to write. */
  fetchBudgetMs?: number;
  now?: () => number;
}): Promise<Summary> {
  const summary: Summary = {
    source: source.name,
    dataDate: null,
    priced: 0,
    added: 0,
    changed: 0,
    unchanged: 0,
    skipped: {
      noProductId: 0,
      notAtSource: 0,
      noMatchingFinish: 0,
      noMarketPrice: 0,
      olderData: 0,
    },
    groupsNotLoaded: 0,
    failures: [],
  };
  const fail = (what: string, error: unknown) =>
    summary.failures.push({ what, reason: reasonOf(error) });

  // The database first: without it there is no reason to call the source.
  let variants: VariantToPrice[];
  try {
    variants = await store.listVariants();
  } catch (error) {
    fail("reading the variants", error);
    return summary;
  }
  if (variants.length === 0) {
    fail("run", "the catalog has no variant to price");
    return summary;
  }

  let date: string;
  let groups: PriceGroup[];
  try {
    date = await source.dataDate();
    summary.dataDate = date;
    groups = await source.listGroups();
  } catch (error) {
    fail("reading the source", error);
    return summary;
  }

  const wanted = new Set(variants.map((variant) => variant.tcgplayerProductId));
  const rows: PriceRow[] = [];
  const deadline = now() + fetchBudgetMs;
  for (const [index, group] of groups.entries()) {
    if (now() >= deadline) {
      const left = groups.length - index;
      summary.groupsNotLoaded += left;
      fail("reading the source", `out of time: ${left} of ${groups.length} groups not asked for`);
      break;
    }
    try {
      for (const row of await source.getPrices(group.id)) {
        if (wanted.has(row.productId)) rows.push(row);
      }
    } catch (error) {
      summary.groupsNotLoaded++;
      fail(`group ${group.id} ${group.name}`, error);
    }
  }

  // A source that published during the run would put new prices under the old date.
  try {
    const dateNow = await source.dataDate();
    if (dateNow !== date) {
      throw new Error(`the data date changed from ${date} to ${dateNow}; nothing written, run again`);
    }
  } catch (error) {
    fail("checking the data date again", error);
    return summary;
  }

  const { prices, skipped } = matchPrices(variants, rows);
  Object.assign(summary.skipped, skipped);

  for (let start = 0; start < prices.length; start += batchSize) {
    const batch = prices.slice(start, start + batchSize);
    try {
      const result = await store.writePrices(source.name, date, batch);
      summary.added += result.added;
      summary.changed += result.changed;
      summary.unchanged += result.unchanged;
      summary.skipped.olderData += result.stale;
      summary.priced += result.added + result.changed + result.unchanged;
    } catch (error) {
      fail(`writing prices ${start + 1} to ${start + batch.length}`, error);
    }
  }

  if (summary.priced === 0) fail("run", "no variant was priced");
  // Only a run with no failure at all counts as having checked this data date (SCRUM-86).
  if (summary.failures.length === 0) {
    try {
      await store.recordRun(source.name, date);
    } catch (error) {
      fail("recording the run", error);
    }
  }
  return summary;
}
