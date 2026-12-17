/** Price history of one variant (P-04). Dates are UTC days, "YYYY-MM-DD". Runs on the server and in the browser. */

export type PricePoint = { date: string; usd: number };

/** The chosen source's points, oldest first, and the last date it was checked. */
export type VariantPrice = { end: string; points: PricePoint[] };

export type PriceCheckRow = { source: string; last_checked_on: string };
export type PricePointRow = { source: string; effective_date: string; market_price_usd: number | string };

export const RANGES = [
  { key: "1D", days: 1 },
  { key: "7D", days: 7 },
  { key: "1M", days: 30 },
  { key: "3M", days: 90 },
  { key: "6M", days: 180 },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

/** The source whose price counts: the one checked most recently (by name when two tie). */
export function newestCheck(checks: PriceCheckRow[]): PriceCheckRow | undefined {
  return [...checks].sort(
    (a, b) => b.last_checked_on.localeCompare(a.last_checked_on) || a.source.localeCompare(b.source),
  )[0];
}

/**
 * The price of the source checked most recently, or null when that source has no price.
 * Sources are never mixed.
 */
export function variantPrice(checks: PriceCheckRow[], points: PricePointRow[]): VariantPrice | null {
  const newest = newestCheck(checks);
  if (!newest) return null;
  const own = points
    .filter((p) => p.source === newest.source)
    .map((p) => ({ date: p.effective_date, usd: Number(p.market_price_usd) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return own.length === 0 ? null : { end: newest.last_checked_on, points: own };
}

/** The current market price in USD: the latest saved one. */
export function currentUsd(price: VariantPrice): number {
  return price.points[price.points.length - 1].usd;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/**
 * One price per day for the last `days` days up to the end date, both ends included: each day has
 * the last price saved on or before it. Null when the history does not reach back to the first day.
 */
export function dailySeries(price: VariantPrice, days: number): PricePoint[] | null {
  const start = addDays(price.end, -days);
  if (price.points[0].date > start) return null;
  let next = 0;
  let usd = price.points[0].usd;
  return Array.from({ length: days + 1 }, (_, i) => {
    const date = addDays(start, i);
    while (next < price.points.length && price.points[next].date <= date) usd = price.points[next++].usd;
    return { date, usd };
  });
}
