/** Price history of one variant (P-04). Dates are UTC days, "YYYY-MM-DD". Runs on the server and in the browser. */

export type PricePoint = { date: string; usd: number };

/**
 * The chosen source's points, oldest first, and the last date it was checked. `checked` holds the
 * first data date recorded for that source and its recorded dates (SCRUM-86); it is absent when
 * none is recorded.
 */
export type VariantPrice = { end: string; points: PricePoint[]; checked?: { since: string; dates: string[] } };

export type PriceCheckRow = { source: string; last_checked_on: string };
export type PricePointRow = { source: string; effective_date: string; market_price_usd: number | string };
export type PriceRunRow = { source: string; data_date: string };

export const RANGES = [
  { key: "1D", days: 1 },
  { key: "7D", days: 7 },
  { key: "1M", days: 30 },
  { key: "3M", days: 90 },
  { key: "6M", days: 180 },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

/** The card page's ranges (SCRUM-138). `null` days is the whole history. */
export const CARD_RANGES = [
  { key: "1W", days: 7 },
  { key: "1M", days: 30 },
  { key: "3M", days: 90 },
  { key: "All", days: null },
] as const;
export type CardRangeKey = (typeof CARD_RANGES)[number]["key"];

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
export function variantPrice(
  checks: PriceCheckRow[],
  points: PricePointRow[],
  runs: PriceRunRow[] = [],
): VariantPrice | null {
  const newest = newestCheck(checks);
  if (!newest) return null;
  const own = points
    .filter((p) => p.source === newest.source)
    .map((p) => ({ date: p.effective_date, usd: Number(p.market_price_usd) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (own.length === 0) return null;
  const price: VariantPrice = { end: newest.last_checked_on, points: own };
  const recorded = runs.filter((r) => r.source === newest.source).map((r) => r.data_date).sort();
  if (recorded.length > 0) price.checked = { since: recorded[0], dates: recorded };
  return price;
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

/**
 * The card chart's days: the last `days` days, or the whole history when null. No day is before the
 * set's release (SCRUM-169): pre-release prices would flatten the line. A price saved before it and
 * still in force counts from the release day. Null when the history does not reach the first day.
 */
export function chartSeries(price: VariantPrice, days: number | null, releaseDate: string | null): PricePoint[] | null {
  const saved = price.points[0].date;
  const first = releaseDate && releaseDate > saved ? releaseDate : saved;
  if (first > price.end) return null;
  const span = days ?? Math.round((Date.parse(price.end) - Date.parse(first)) / DAY_MS);
  return addDays(price.end, -span) < first ? null : dailySeries(price, span);
}

/**
 * For each day of a series, whether its price was checked (SCRUM-86): the run of that day is
 * recorded, a price was saved on it, it is the last checked date, or it is from before recording
 * started, so nobody can tell.
 */
export function checkedDays(price: VariantPrice, series: PricePoint[]): boolean[] {
  const { checked } = price;
  if (!checked) return series.map(() => true);
  const known = new Set([...checked.dates, ...price.points.map((p) => p.date), price.end]);
  return series.map((day) => day.date < checked.since || known.has(day.date));
}

/** The day before a date. */
export const previousDay = (date: string) => addDays(date, -1);

/**
 * The price one day before the last checked date, for the one-day change. Null when the history
 * does not reach that day or the day was never checked (SCRUM-150): the price carried to it may be
 * months old.
 */
export function previousUsd(price: VariantPrice): number | null {
  const series = dailySeries(price, 1);
  return series && checkedDays(price, series)[0] ? series[0].usd : null;
}
