// What a search result row says about price (P-05). Runs on the server and in the browser.

import {
  currentUsd,
  previousUsd,
  type PriceCheckRow,
  type PricePointRow,
  type PriceRunRow,
  variantPrice,
} from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { formatUsd, formatVnd, usdToVnd } from "@/lib/money";
import type { RowPrice } from "@/lib/search/query";

export type PricedVariant = {
  finish: string;
  language: string;
  graded: boolean;
  checks: PriceCheckRow[];
  /** At least the two newest points of the source checked most recently. */
  points: PricePointRow[];
  /** The chosen source's first recorded run and whether the previous day is one (SCRUM-150). */
  runs?: PriceRunRow[];
};

const FINISH_ORDER = ["Normal", "Holofoil", "Reverse Holofoil"];
const finishRank = (finish: string) => {
  const rank = FINISH_ORDER.indexOf(finish);
  return rank === -1 ? FINISH_ORDER.length : rank;
};

/** English first, then finish order, then ungraded before graded. */
function byRowOrder(a: PricedVariant, b: PricedVariant): number {
  return (
    Number(a.language !== "en") - Number(b.language !== "en") ||
    a.language.localeCompare(b.language) ||
    finishRank(a.finish) - finishRank(b.finish) ||
    a.finish.localeCompare(b.finish) ||
    Number(a.graded) - Number(b.graded)
  );
}

export type Printing = { id: number; finish: string };
export type CardPrice = RowPrice & { checkedOn: string };

/**
 * What a card tile shows and adds (SCRUM-136): the first printing in row order with a price, else
 * the first one at all. Both are null for a card without printings.
 */
export function cardOffer(variants: (PricedVariant & { id: number })[]): {
  price: CardPrice | null;
  printing: Printing | null;
} {
  const ordered = [...variants].sort(byRowOrder);
  for (const variant of ordered) {
    const price = variantPrice(variant.checks, variant.points, variant.runs);
    if (!price) continue;
    const row = rowPrice([variant])!;
    return { price: { ...row, checkedOn: price.end }, printing: { id: variant.id, finish: variant.finish } };
  }
  const first = ordered[0];
  return { price: null, printing: first ? { id: first.id, finish: first.finish } : null };
}

/** The first variant in row order that has a price, or null when none has one. */
export function rowPrice(variants: PricedVariant[]): RowPrice | null {
  for (const variant of [...variants].sort(byRowOrder)) {
    const price = variantPrice(variant.checks, variant.points, variant.runs);
    if (!price) continue;
    return { finish: variant.finish, usd: currentUsd(price), previousUsd: previousUsd(price) };
  }
  return null;
}

export const DASH = "\u2014";

export type Direction = "up" | "down" | "flat";

export type RowPriceText = {
  price: string;
  change: { text: string; direction: Direction } | null;
};

/**
 * The row's amounts in the chosen currency. The change and its percent come from the USD prices;
 * only the amount is converted. With VND and no rate, nothing is shown as money.
 */
export function describeRowPrice(row: RowPrice | null, currency: Currency, vndRate: number | null): RowPriceText {
  const money =
    currency === "USD" ? formatUsd : vndRate === null ? null : (usd: number) => formatVnd(usdToVnd(usd, vndRate));
  if (!row || !money) return { price: DASH, change: null };
  const price = money(row.usd);
  if (row.previousUsd === null) return { price, change: null };

  const delta = Math.round((row.usd - row.previousUsd) * 100) / 100;
  const direction: Direction = delta > 0 ? "up" : delta < 0 ? "down" : "flat";
  const sign = direction === "up" ? "+" : direction === "down" ? "\u2212" : "";
  const percent =
    row.previousUsd === 0 ? DASH : `${sign}${Math.abs((delta / row.previousUsd) * 100).toFixed(2)}%`;
  return { price, change: { text: `${sign}${money(Math.abs(delta))} (${percent})`, direction } };
}
