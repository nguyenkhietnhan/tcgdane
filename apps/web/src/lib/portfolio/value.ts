/**
 * Line value and gain/loss of a portfolio's holdings (SCRUM-34), in the shown currency. Works in
 * hundredths so that sums are exact; rounding is left to the formatting. A manual price (SCRUM-36)
 * replaces the market price.
 */

import type { Currency } from "@/lib/currency";
import { usdToVnd } from "@/lib/money";
import { type Cost, marketTotal } from "./holding";
import type { Holding } from "./holdings";

/** `percent` is null when the cost basis is zero. */
export type Gain = { amount: number; percent: number | null };

export type Line = {
  /** Unit price times quantity, or null without a market or manual price. */
  value: number | null;
  /** Value minus cost basis, or null without a price or a cost. */
  gain: Gain | null;
};

export type PortfolioValue = {
  lines: Line[];
  /** Sum of the line values; a holding without a value counts as zero. */
  total: number;
  /** Over the holdings that have both a cost and a value, or null when none has. */
  gain: Gain | null;
  /** How many holdings `gain` covers. */
  included: number;
};

const hundredths = (amount: number) => Math.round(amount * 100);

function gainOf(value: number, basis: number): Gain {
  const difference = value - basis;
  return { amount: difference / 100, percent: basis === 0 ? null : (difference / basis) * 100 };
}

/** `rate` is VND for one USD today; in VND without one there is nothing to show (null). */
export function portfolioValue(
  holdings: Pick<Holding, "quantity" | "priceUsd" | "cost" | "override">[],
  currency: Currency,
  rate: number | null,
): PortfolioValue | null {
  if (currency === "VND" && rate === null) return null;
  const convert = (usd: number) => (currency === "VND" ? usdToVnd(usd, rate as number) : usd);

  let valued = 0;
  let spent = 0;
  let included = 0;
  let manual = 0;
  // The saved amount in the shown currency; never converted again (D19).
  const saved = (amount: Cost) => hundredths(currency === "VND" ? amount.vnd : amount.usd);
  const lines = holdings.map(({ quantity, priceUsd, cost, override }): Line => {
    let value: number;
    if (override) {
      value = saved(override) * quantity;
      manual += value;
    } else {
      if (priceUsd === null) return { value: null, gain: null };
      value = hundredths(convert((hundredths(priceUsd) * quantity) / 100));
    }
    if (cost === null) return { value: value / 100, gain: null };
    const basis = saved(cost) * quantity;
    valued += value;
    spent += basis;
    included += 1;
    return { value: value / 100, gain: gainOf(value, basis) };
  });

  return {
    lines,
    total: (hundredths(convert(marketTotal(holdings).usd)) + manual) / 100,
    gain: included === 0 ? null : gainOf(valued, spent),
    included,
  };
}
