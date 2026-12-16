// Which source price belongs to which variant (spec FR-007). A wrong price is worse than none.

import type { PriceRow } from "./source.ts";

export type VariantToPrice = {
  id: number;
  finish: string;
  tcgplayerProductId: number | null;
};

export type VariantPrice = { variantId: number; priceUsd: number };

export type MatchSkips = {
  noProductId: number;
  notAtSource: number;
  noMatchingFinish: number;
  noMarketPrice: number;
};

// Old sets name their finishes differently at TCGplayer. Used only when no row has the exact
// name. A 1st Edition variant can carry the unlimited product ID, so it has no unlimited alias.
const ALIASES: Record<string, string> = {
  Normal: "Unlimited",
  Holofoil: "Unlimited Holofoil",
  "1st Edition": "1st Edition Holofoil",
};

/** Prices are stored in cents; one that rounds to 0 or less is no price. */
function isPrice(value: number | null | undefined): value is number {
  return typeof value === "number" && Math.round(value * 100) > 0;
}

export function matchPrices(
  variants: VariantToPrice[],
  rows: PriceRow[],
): { prices: VariantPrice[]; skipped: MatchSkips } {
  const products = new Map<number, Map<string, number | null>>();
  for (const row of rows) {
    const finishes = products.get(row.productId) ?? new Map<string, number | null>();
    if (!isPrice(finishes.get(row.finish))) finishes.set(row.finish, row.marketPriceUsd);
    products.set(row.productId, finishes);
  }

  const prices: VariantPrice[] = [];
  const skipped: MatchSkips = {
    noProductId: 0,
    notAtSource: 0,
    noMatchingFinish: 0,
    noMarketPrice: 0,
  };
  for (const variant of variants) {
    if (variant.tcgplayerProductId === null) {
      skipped.noProductId++;
      continue;
    }
    const finishes = products.get(variant.tcgplayerProductId);
    if (!finishes) {
      skipped.notAtSource++;
      continue;
    }
    const name = finishes.has(variant.finish) ? variant.finish : ALIASES[variant.finish];
    if (name === undefined || !finishes.has(name)) {
      skipped.noMatchingFinish++;
      continue;
    }
    const price = finishes.get(name);
    if (!isPrice(price)) {
      skipped.noMarketPrice++;
      continue;
    }
    prices.push({ variantId: variant.id, priceUsd: price });
  }
  return { prices, skipped };
}
