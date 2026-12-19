/**
 * Line value and gain/loss of a portfolio's holdings (SCRUM-34), in the shown currency. Works in
 * hundredths so that sums are exact; rounding is left to the formatting.
 */

import type { Currency } from "@/lib/currency";
import { usdToVnd } from "@/lib/money";
import { marketTotal } from "./holding";
import type { Holding } from "./holdings";

/** `percent` is null when the cost basis is zero. */
export type Gain = { amount: number; percent: number | null };

export type Line = {
  /** Price times quantity, or null without a price. */
  value: number | null;
  /** Value minus cost basis, or null without a price or a cost. */
  gain: Gain | null;
};

export type PortfolioValue = {
  lines: Line[];
  /** Sum of the line values; a holding without a price counts as zero. */
  total: number;
  /** Over the holdings that have both a cost and a price, or null when none has. */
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
  holdings: Pick<Holding, "quantity" | "priceUsd" | "cost">[],
  currency: Currency,
  rate: number | null,
): PortfolioValue | null {
  if (currency === "VND" && rate === null) return null;
  const convert = (usd: number) => (currency === "VND" ? usdToVnd(usd, rate as number) : usd);

  let valued = 0;
  let spent = 0;
  let included = 0;
  const lines = holdings.map(({ quantity, priceUsd, cost }): Line => {
    if (priceUsd === null) return { value: null, gain: null };
    const value = hundredths(convert((hundredths(priceUsd) * quantity) / 100));
    if (cost === null) return { value: value / 100, gain: null };
    // The saved amount in the shown currency; never converted again (D19).
    const basis = hundredths(currency === "VND" ? cost.vnd : cost.usd) * quantity;
    valued += value;
    spent += basis;
    included += 1;
    return { value: value / 100, gain: gainOf(value, basis) };
  });

  return {
    lines,
    total: convert(marketTotal(holdings).usd),
    gain: included === 0 ? null : gainOf(valued, spent),
    included,
  };
}
