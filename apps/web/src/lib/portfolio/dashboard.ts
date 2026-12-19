/**
 * The dashboard over all of a collector's holdings (SCRUM-37): total and gain/loss by the
 * portfolio rules, and what the cards owned now were worth on each day of the last 180.
 */

import { checkedDays, currentUsd, RANGES, type VariantPrice } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { usdToVnd } from "@/lib/money";
import { type Cost, marketTotal } from "./holding";
import { type Gain, portfolioValue } from "./value";

export type DashboardHolding = {
  variantId: number;
  quantity: number;
  /** Cost per unit as saved, or null. */
  cost: Cost | null;
  /** The collector's own price per unit, or null. */
  override: Cost | null;
  /**
   * The market price history of the variant, from its most recently checked source; null without a
   * price or with a manual price.
   */
  price: VariantPrice | null;
};

/** `value` is in the shown currency. */
export type DayValue = { date: string; value: number; checked: boolean };

export type Dashboard = {
  total: number;
  gain: Gain | null;
  /** How many holdings `gain` covers, out of `holdings`. */
  included: number;
  holdings: number;
  /** Holdings with neither a market nor a manual price; they count as zero. */
  unpriced: number;
  /** One entry per day, oldest first, ending on the newest price check. */
  series: DayValue[];
  /** A range has enough history when it starts on or after this date; null when nothing has a price. */
  from: string | null;
};

/** The longest range, and so how far back the series and the price reads go. */
export const HISTORY_DAYS = Math.max(...RANGES.map((r) => r.days));

const DAY_MS = 24 * 60 * 60 * 1000;

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/**
 * `today` ends the series when nothing is priced from the market. `rate` is VND for one USD today;
 * in VND without one there is nothing to show (null).
 */
export function buildDashboard(
  holdings: DashboardHolding[],
  currency: Currency,
  rate: number | null,
  today: string,
): Dashboard | null {
  const priced = holdings.map((h) => ({ ...h, priceUsd: h.price ? currentUsd(h.price) : null }));
  const worth = portfolioValue(priced, currency, rate);
  if (!worth) return null;

  const convert = (usd: number) => (currency === "VND" ? usdToVnd(usd, rate as number) : usd);
  // Manual prices count their saved amount on every day (D19).
  const manual = holdings.reduce(
    (sum, { override, quantity }) =>
      override ? sum + Math.round((currency === "VND" ? override.vnd : override.usd) * 100) * quantity : sum,
    0,
  );

  // Copies per variant, so that each price history is walked once.
  const market = new Map<number, { price: VariantPrice; quantity: number }>();
  for (const { variantId, quantity, override, price } of holdings) {
    if (override || !price) continue;
    const entry = market.get(variantId);
    if (entry) entry.quantity += quantity;
    else market.set(variantId, { price, quantity });
  }
  const variants = [...market.values()];

  const end = variants.reduce((latest, { price }) => (price.end > latest ? price.end : latest), "") || today;
  const days = Array.from({ length: HISTORY_DAYS + 1 }, (_, i) => ({ date: addDays(end, i - HISTORY_DAYS), usd: 0 }));
  const cents = days.map(() => 0);
  const checked = days.map(() => true);
  for (const { price, quantity } of variants) {
    let next = 0;
    let unit = 0;
    const own = checkedDays(price, days);
    days.forEach(({ date }, i) => {
      while (next < price.points.length && price.points[next].date <= date) unit = price.points[next++].usd;
      cents[i] += Math.round(unit * 100) * quantity;
      if (!own[i]) checked[i] = false;
    });
  }
  // The last day is the total itself, so it is always drawn.
  checked[HISTORY_DAYS] = true;

  // The same sum as `portfolioValue`, so that the last day equals the total.
  const series = days.map(({ date }, i) => ({
    date,
    value: (Math.round(convert(cents[i] / 100) * 100) + manual) / 100,
    checked: checked[i],
  }));

  const from =
    variants.length === 0 && !holdings.some((h) => h.override)
      ? null
      : variants.reduce((latest, { price }) => (price.points[0].date > latest ? price.points[0].date : latest), days[0].date);

  return {
    total: worth.total,
    gain: worth.gain,
    included: worth.included,
    holdings: holdings.length,
    unpriced: marketTotal(priced).unpriced,
    series,
    from,
  };
}
