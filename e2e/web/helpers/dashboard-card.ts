/**
 * Variants with a fixed price history for the dashboard tests (SCRUM-37). The chart ends on the last
 * checked date, so fixed past dates work with any clock.
 */

/** The last checked date of the seeded variants. */
export const END = "2026-06-30";

/** The date `days` days before END. */
export function beforeEnd(days: number): string {
  return new Date(Date.parse(`${END}T00:00:00Z`) - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** A variant checked on END, with the given prices; $10.00 for the last 200 days when left out. */
export function historyVariant(prices: { date: string; usd: number }[] = [{ date: beforeEnd(200), usd: 10 }], source = "tcgcsv") {
  return { finish: "Normal", checks: [{ date: END, source }], prices: prices.map((p) => ({ ...p, source })) };
}

/** A variant with no price at all. */
export const unpriced = { finish: "Normal" };
