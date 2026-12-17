import { describe, expect, it, vi } from "vitest";
import { DASH, describeRowPrice, type PricedVariant, rowPrice } from "@/lib/search/price";
import { loadRowPrices } from "@/lib/search/row-prices";

const variant = (over: Partial<PricedVariant> & { usd?: number[] } = {}): PricedVariant => {
  const { usd = [10, 12.5], ...rest } = over;
  return {
    finish: "Normal",
    language: "en",
    graded: false,
    checks: [{ source: "tcgcsv", last_checked_on: "2026-12-16" }],
    points: usd.map((value, i) => ({
      source: "tcgcsv",
      effective_date: i === usd.length - 1 ? "2026-12-16" : "2026-12-10",
      market_price_usd: value,
    })),
    ...rest,
  };
};

describe("rowPrice", () => {
  it("gives the current price and the one a day before the last checked date", () => {
    expect(rowPrice([variant()])).toEqual({ finish: "Normal", usd: 12.5, previousUsd: 10 });
  });

  it("treats a price unchanged for days as no change", () => {
    const points = [{ source: "tcgcsv", effective_date: "2026-12-01", market_price_usd: "4.00" }];
    expect(rowPrice([variant({ points })])).toMatchObject({ usd: 4, previousUsd: 4 });
  });

  it("has no previous price with less than a day of history", () => {
    expect(rowPrice([variant({ usd: [3] })])).toMatchObject({ usd: 3, previousUsd: null });
  });

  it("takes the first priced variant: English, finish order, ungraded", () => {
    const variants = [
      variant({ finish: "Normal", points: [] }),
      variant({ finish: "1st Edition" }),
      variant({ finish: "Reverse Holofoil" }),
      variant({ finish: "Holofoil", graded: true, usd: [1, 2] }),
      variant({ finish: "Holofoil", usd: [5, 6] }),
      variant({ finish: "Normal", language: "ja" }),
    ];
    expect(rowPrice(variants)).toEqual({ finish: "Holofoil", usd: 6, previousUsd: 5 });
  });

  it("is null when no variant has a price", () => {
    expect(rowPrice([])).toBeNull();
    expect(rowPrice([variant({ points: [] }), variant({ checks: [] })])).toBeNull();
  });
});

describe("describeRowPrice", () => {
  const row = (usd: number, previousUsd: number | null) => ({ finish: "Normal", usd, previousUsd });

  it.each([
    [row(12.5, 10), "$12.50", "+$2.50 (+25.00%)", "up"],
    [row(7.5, 10), "$7.50", "\u2212$2.50 (\u221225.00%)", "down"],
    [row(10, 10), "$10.00", "$0.00 (0.00%)", "flat"],
    [row(1, 0), "$1.00", `+$1.00 (${DASH})`, "up"],
  ])("formats %j", (value, price, text, direction) => {
    expect(describeRowPrice(value, "USD", null)).toEqual({ price, change: { text, direction } });
  });

  it("converts the amounts to rounded VND and keeps the USD percent", () => {
    expect(describeRowPrice(row(7.5, 10), "VND", 25000)).toEqual({
      price: "188,000 \u20ab",
      change: { text: "\u221263,000 \u20ab (\u221225.00%)", direction: "down" },
    });
  });

  it("shows dashes without a price or, in VND, without a rate", () => {
    expect(describeRowPrice(null, "USD", null)).toEqual({ price: DASH, change: null });
    expect(describeRowPrice(row(12.5, 10), "VND", null)).toEqual({ price: DASH, change: null });
    expect(describeRowPrice(row(12.5, null), "USD", null)).toEqual({ price: "$12.50", change: null });
  });
});

describe("loadRowPrices", () => {
  const client = (first: unknown, second: unknown) => {
    const limit = vi.fn().mockResolvedValue(second);
    const builder = {
      select: () => builder,
      in: vi.fn((column: string) => (column === "product_id" ? Promise.resolve(first) : builder)),
      eq: vi.fn(() => builder),
      order: () => builder,
      limit,
    };
    return { builder, limit, client: { from: () => builder } as never };
  };
  const rows = [
    {
      id: 11,
      product_id: 1,
      finish: "Normal",
      language: "en",
      grade_company: null,
      price_check: [{ source: "tcgcsv", last_checked_on: "2026-12-16" }],
    },
  ];

  it("reads the two newest points of the chosen source only", async () => {
    const points = [
      { source: "tcgcsv", effective_date: "2026-12-16", market_price_usd: 12.5 },
      { source: "tcgcsv", effective_date: "2026-12-10", market_price_usd: 10 },
    ];
    const fake = client({ data: rows, error: null }, { data: [{ id: 11, price_point: points }], error: null });
    const prices = await loadRowPrices(fake.client, [1, 2]);
    expect([...prices]).toEqual([[1, { finish: "Normal", usd: 12.5, previousUsd: 10 }]]);
    expect(fake.builder.eq).toHaveBeenCalledWith("price_point.source", "tcgcsv");
    expect(fake.limit).toHaveBeenCalledWith(2, { referencedTable: "price_point" });
  });

  it("throws when a read fails", async () => {
    const error = { message: "boom" };
    await expect(loadRowPrices(client({ data: null, error }, null).client, [1])).rejects.toBe(error);
    await expect(loadRowPrices(client({ data: rows, error: null }, { data: null, error }).client, [1])).rejects.toBe(
      error,
    );
  });
});
