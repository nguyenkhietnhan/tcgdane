// The daily rate run: every day since the source's first that has no rate yet, newest first, so
// old days that keep failing never hold back new ones.

import type { FxSource } from "./source.ts";
import type { FxRate, FxStore } from "./store.ts";

/** The first day the source publishes. */
export const FIRST_RATE_DATE = "2024-03-06";
/** A source that is down must not be asked for a thousand days. */
export const MAX_FAILURES_IN_A_ROW = 5;
const BATCH_SIZE = 100;

export type FxSummary = {
  latestDate: string;
  added: number;
  /** Days the source does not have. */
  skipped: number;
  /** Rates stored before plus those added now. */
  stored: number;
  failures: { what: string; reason: string }[];
};

const previousDay = (date: string) =>
  new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function runFxIngest({
  source,
  store,
}: {
  source: FxSource;
  store: FxStore;
}): Promise<FxSummary> {
  const known = new Set(await store.listDates());
  const latestDate = await source.latestDate();
  const summary: FxSummary = { latestDate, added: 0, skipped: 0, stored: known.size, failures: [] };

  let batch: FxRate[] = [];
  async function save() {
    if (batch.length === 0) return;
    await store.insertRates(batch);
    summary.added += batch.length;
    summary.stored += batch.length;
    batch = [];
  }

  let failuresInARow = 0;
  for (let date = latestDate; date >= FIRST_RATE_DATE; date = previousDay(date)) {
    if (known.has(date)) {
      failuresInARow = 0;
      continue;
    }
    try {
      const usdVnd = await source.rateOn(date);
      failuresInARow = 0;
      if (usdVnd === null) summary.skipped++;
      else batch.push({ date, usdVnd, source: source.name });
    } catch (error) {
      summary.failures.push({ what: date, reason: reasonOf(error) });
      if (++failuresInARow >= MAX_FAILURES_IN_A_ROW) break;
    }
    if (batch.length >= BATCH_SIZE) await save();
  }
  await save();
  return summary;
}
