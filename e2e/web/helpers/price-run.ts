/**
 * A seeded card with recorded price runs (SCRUM-86). Recorded dates are shared by every variant of
 * a source and tests run in parallel, so each test uses its own source name, never "tcgcsv".
 */
import type { Page } from "@playwright/test";
import type { CardPage } from "../pages/card.page";
import { call, uniqueTag } from "./browse-seed";
import { withPriceCard } from "./price-card";

export type RunSeed = {
  /** Recorded data dates of the source. */
  recorded: string[];
  /** Saved prices; $5.00 on 2026-01-01 when left out. */
  prices?: { date: string; usd: number }[];
};

/** The last checked date of the seeded variant: the 7D range is Jan 3 to 10. */
export const END = "2026-01-10";

/** The seeded variant, with its price check and prices under `source`. */
export function runVariant(source: string, prices = [{ date: "2026-01-01", usd: 5 }]) {
  return { finish: "Normal", checks: [{ date: END, source }], prices: prices.map((p) => ({ ...p, source })) };
}

/** Records the dates for a new source of this test, and deletes them afterwards. */
export async function withRecordedRuns(recorded: string[], check: (source: string) => Promise<void>) {
  const source = `e2e-${uniqueTag()}`;
  try {
    if (recorded.length > 0) await call("POST", "price_run", recorded.map((data_date) => ({ source, data_date })));
    await check(source);
  } finally {
    await call("DELETE", `price_run?source=eq.${source}`);
  }
}

/** The card page of one variant with the given recorded runs. */
export async function withRunCard(page: Page, seed: RunSeed, check: (card: CardPage, open: () => Promise<void>) => Promise<void>) {
  await withRecordedRuns(seed.recorded, (source) => withPriceCard(page, [runVariant(source, seed.prices)], check));
}
