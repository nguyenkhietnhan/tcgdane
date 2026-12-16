import { describe, expect, it } from "vitest";
import { matchPrices, type VariantToPrice } from "../../src/lib/prices/match.ts";
import type { PriceRow } from "../../src/lib/prices/source.ts";

const variant = (id: number, finish: string, productId: number | null = 1): VariantToPrice => ({
  id,
  finish,
  tcgplayerProductId: productId,
});
const row = (finish: string, price: number | null): PriceRow => ({
  productId: 1,
  finish,
  marketPriceUsd: price,
});

describe("matchPrices", () => {
  it("gives each finish of one product its own price", () => {
    const { prices } = matchPrices(
      [variant(1, "Normal"), variant(2, "Reverse Holofoil")],
      [row("Reverse Holofoil", 3), row("Normal", 1)],
    );
    expect(prices).toEqual([
      { variantId: 1, priceUsd: 1 },
      { variantId: 2, priceUsd: 3 },
    ]);
  });

  it.each([
    ["Normal", "Unlimited"],
    ["Holofoil", "Unlimited Holofoil"],
    ["1st Edition", "1st Edition Holofoil"],
  ])("matches %s to the old name %s", (finish, sourceName) => {
    expect(matchPrices([variant(1, finish)], [row(sourceName, 5)]).prices).toEqual([
      { variantId: 1, priceUsd: 5 },
    ]);
  });

  it("prefers the exact name over the old one", () => {
    const rows = [row("Unlimited", 9), row("Normal", 1)];
    expect(matchPrices([variant(1, "Normal")], rows).prices).toEqual([
      { variantId: 1, priceUsd: 1 },
    ]);
  });

  it("does not fall back to the old name when the exact row has no price", () => {
    const result = matchPrices([variant(1, "Normal")], [row("Normal", null), row("Unlimited", 9)]);
    expect(result.prices).toEqual([]);
    expect(result.skipped.noMarketPrice).toBe(1);
  });

  it("never gives a 1st Edition variant an unlimited price", () => {
    const rows = ["Normal", "Holofoil", "Unlimited", "Unlimited Holofoil"].map((f) => row(f, 2));
    const result = matchPrices([variant(1, "1st Edition")], rows);
    expect(result.prices).toEqual([]);
    expect(result.skipped.noMatchingFinish).toBe(1);
  });

  it("counts why a variant has no price", () => {
    const { prices, skipped } = matchPrices(
      [variant(1, "Normal", null), variant(2, "Normal", 2), variant(3, "W Promo")],
      [row("Normal", 1)],
    );
    expect(prices).toEqual([]);
    expect(skipped).toEqual({
      noProductId: 1,
      notAtSource: 1,
      noMatchingFinish: 1,
      noMarketPrice: 0,
    });
  });

  it.each([null, 0, -1, 0.004])("never uses %s as a price", (price) => {
    const result = matchPrices([variant(1, "Normal")], [row("Normal", price)]);
    expect(result.prices).toEqual([]);
    expect(result.skipped.noMarketPrice).toBe(1);
  });

  it("keeps a usable price when a product is listed twice", () => {
    const rows = [row("Normal", 4), row("Normal", null)];
    expect(matchPrices([variant(1, "Normal")], rows).prices).toEqual([
      { variantId: 1, priceUsd: 4 },
    ]);
  });
});
