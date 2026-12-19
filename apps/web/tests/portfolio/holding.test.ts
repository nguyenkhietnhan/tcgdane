import { describe, expect, it } from "vitest";
import {
  convertCost,
  type HoldingInput,
  HOLDING_MESSAGES as MESSAGES,
  marketTotal,
  parseEdit,
  parseHolding,
} from "@/lib/portfolio/holding";

const NOW = new Date("2026-06-15T12:00:00Z");
const input = (extra: Partial<HoldingInput> = {}): HoldingInput => ({
  portfolioId: "p",
  variantId: "1",
  condition: "NM",
  quantity: "1",
  purchaseDate: "2026-06-15",
  today: "2026-06-15",
  cost: "",
  costCurrency: "USD",
  ...extra,
});
const errors = (extra: Partial<HoldingInput>, now = NOW) => {
  const parsed = parseHolding(input(extra), now);
  return "errors" in parsed ? parsed.errors : {};
};

describe("parseHolding", () => {
  it("accepts a holding without a cost", () => {
    expect(parseHolding(input({ quantity: " 2 " }), NOW)).toEqual({
      values: { quantity: 2, purchaseDate: "2026-06-15", cost: null },
    });
  });

  it.each(["1", "100000"])("accepts quantity %s", (quantity) => {
    expect(errors({ quantity })).toEqual({});
  });

  it.each(["0", "100001", "1.5", "-1", "", "1e3"])("refuses quantity %j", (quantity) => {
    expect(errors({ quantity })).toEqual({ quantity: MESSAGES.quantity });
  });

  it.each([
    ["USD", "0"],
    ["USD", "12.34"],
    ["USD", "1000000"],
    ["VND", "25000000000"],
  ])("accepts a cost of %s %s", (costCurrency, cost) => {
    expect(errors({ cost, costCurrency })).toEqual({});
  });

  it.each([
    ["USD", "-1", MESSAGES.costUsd],
    ["USD", "1.005", MESSAGES.costUsd],
    ["USD", "1,5", MESSAGES.costUsd],
    ["USD", "1000000.01", MESSAGES.costUsd],
    ["VND", "10.5", MESSAGES.costVnd],
    ["VND", "25000000001", MESSAGES.costVnd],
    ["EUR", "1", MESSAGES.costUsd],
  ])("refuses a cost of %s %s", (costCurrency, cost, message) => {
    expect(errors({ cost, costCurrency })).toEqual({ cost: message });
  });

  it.each(["1996-01-01", "2026-06-15"])("accepts the date %s", (purchaseDate) => {
    expect(errors({ purchaseDate })).toEqual({});
  });

  it.each(["1995-12-31", "2026-06-16", "2026-02-30", "", "15/06/2026"])("refuses the date %j", (purchaseDate) => {
    expect(errors({ purchaseDate })).toEqual({ date: MESSAGES.date });
  });

  it("accepts a today that is ahead of UTC, but none past UTC+14", () => {
    const evening = new Date("2026-06-15T20:00:00Z");
    expect(errors({ purchaseDate: "2026-06-16", today: "2026-06-16" }, evening)).toEqual({});
    expect(errors({ purchaseDate: "2026-06-17", today: "2026-06-17" }, evening)).toEqual({ date: MESSAGES.date });
    expect(errors({ purchaseDate: "2026-06-17", today: "not a date" }, evening)).toEqual({ date: MESSAGES.date });
  });
});

describe("convertCost (D19)", () => {
  it("keeps the entered amount and converts the other to 2 decimals", () => {
    expect(convertCost({ amount: 10, currency: "USD" }, 26_000)).toEqual({ usd: 10, vnd: 260_000, currency: "USD" });
    expect(convertCost({ amount: 100_000, currency: "VND" }, 26_000)).toEqual({
      usd: 3.85,
      vnd: 100_000,
      currency: "VND",
    });
    expect(convertCost({ amount: 1.15, currency: "USD" }, 25_432.2).vnd).toBe(29_247.03);
  });
});

describe("marketTotal", () => {
  it("sums price times quantity and counts the unpriced", () => {
    expect(marketTotal([{ quantity: 2, priceUsd: 12.34 }, { quantity: 5, priceUsd: null }])).toEqual({
      usd: 24.68,
      unpriced: 1,
    });
    expect(marketTotal([{ quantity: 3, priceUsd: 0.1 }, { quantity: 1, priceUsd: 0.2 }]).usd).toBe(0.5);
    expect(marketTotal([])).toEqual({ usd: 0, unpriced: 0 });
    const override = { usd: 1, vnd: 25_000, currency: "USD" as const };
    expect(marketTotal([{ quantity: 2, priceUsd: 5, override }, { quantity: 1, priceUsd: null, override }])).toEqual({
      usd: 0,
      unpriced: 0,
    });
  });
});

describe("parseEdit", () => {
  const input = { quantity: " 3 ", condition: "NM", cost: "", costCurrency: "USD", price: "", priceCurrency: "USD" };

  it("reads a quantity and an optional cost", () => {
    expect(parseEdit(input)).toEqual({ values: { quantity: 3, cost: null, price: null } });
    expect(parseEdit({ ...input, cost: "12.5" })).toEqual({
      values: { quantity: 3, cost: { amount: 12.5, currency: "USD" }, price: null },
    });
  });

  it("reads an optional manual price, with the limits of a cost (SCRUM-36)", () => {
    expect(parseEdit({ ...input, price: "0" })).toEqual({
      values: { quantity: 3, cost: null, price: { amount: 0, currency: "USD" } },
    });
    expect(parseEdit({ ...input, price: "25000000001", priceCurrency: "VND" })).toEqual({
      errors: { price: MESSAGES.costVnd },
    });
    expect(parseEdit({ ...input, price: "1000001" })).toEqual({ errors: { price: MESSAGES.costUsd } });
  });

  it("has the limits of adding", () => {
    expect(parseEdit({ ...input, quantity: "100001", cost: "1.5", costCurrency: "VND" })).toEqual({
      errors: { quantity: MESSAGES.quantity, cost: MESSAGES.costVnd },
    });
  });
});
