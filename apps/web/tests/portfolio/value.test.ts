import { describe, expect, it } from "vitest";
import { portfolioValue } from "@/lib/portfolio/value";

const held = (priceUsd: number | null, quantity = 1, usd: number | null = null, vnd = (usd ?? 0) * 25_000) => ({
  quantity,
  priceUsd,
  cost: usd === null ? null : { usd, vnd, currency: "USD" as const },
  override: null,
});
const own = (usd: number, vnd: number) => ({ usd, vnd, currency: "VND" as const });

describe("portfolioValue", () => {
  it("values each line and sums the portfolio", () => {
    const worth = portfolioValue([held(12.34, 2, 10), held(8, 1, 10)], "USD", null);
    expect(worth?.lines.map((l) => l.value)).toEqual([24.68, 8]);
    expect(worth?.lines[0].gain?.amount).toBe(4.68);
    expect(worth?.lines[0].gain?.percent).toBeCloseTo(23.4, 10);
    expect(worth?.lines[1].gain).toEqual({ amount: -2, percent: -20 });
    expect(worth?.total).toBe(32.68);
    expect(worth?.gain?.amount).toBe(2.68);
    expect(worth?.gain?.percent).toBeCloseTo(8.9333, 3);
    expect(worth?.included).toBe(2);
  });

  it("leaves holdings without a cost or a price out of the gain/loss", () => {
    const worth = portfolioValue([held(12.34, 1, 10), held(5), held(null, 1, 10)], "USD", null);
    expect(worth?.lines[1]).toEqual({ value: 5, gain: null });
    expect(worth?.lines[2]).toEqual({ value: null, gain: null });
    expect(worth?.total).toBe(17.34);
    expect(worth?.gain?.amount).toBe(2.34);
    expect(worth?.included).toBe(1);
  });

  it("has no gain/loss when no holding qualifies, and no percent on a zero basis", () => {
    expect(portfolioValue([held(5), held(null, 1, 1)], "USD", null)?.gain).toBeNull();
    expect(portfolioValue([held(5, 1, 0)], "USD", null)?.gain).toEqual({ amount: 5, percent: null });
    expect(portfolioValue([], "USD", null)).toEqual({ lines: [], total: 0, gain: null, included: 0 });
  });

  it("adds small prices and large quantities exactly", () => {
    const worth = portfolioValue([held(0.1, 3, 0.1), held(0.07, 100_000, 0.07)], "USD", null);
    expect(worth?.total).toBe(7000.3);
    expect(worth?.gain).toEqual({ amount: 0, percent: 0 });
  });

  it("uses today's rate for the value and the saved dong for the cost", () => {
    const worth = portfolioValue([held(12.34, 2, 10, 250_000)], "VND", 26_000);
    expect(worth?.lines[0].value).toBe(641_680);
    expect(worth?.total).toBeCloseTo(641_680, 6);
    expect(worth?.gain?.amount).toBe(141_680);
    expect(worth?.gain?.percent).toBeCloseTo(28.336, 3);
  });

  it("uses a manual price instead of the market price, for that holding only (SCRUM-36)", () => {
    const worth = portfolioValue(
      [{ ...held(12.34, 2, 10), override: own(15, 390_000) }, held(12.34, 1, 10), { ...held(null, 2), override: own(5, 130_000) }],
      "USD",
      null,
    );
    expect(worth?.lines.map((l) => l.value)).toEqual([30, 12.34, 10]);
    expect(worth?.lines[0].gain).toEqual({ amount: 10, percent: 50 });
    expect(worth?.total).toBe(52.34);
    expect(worth?.gain?.amount).toBe(12.34);
    expect(worth?.included).toBe(2);
  });

  it("uses the saved dong of a manual price in VND, not today's rate", () => {
    const worth = portfolioValue([{ ...held(12.34, 2), override: own(20, 500_000) }, held(1)], "VND", 26_000);
    expect(worth?.lines.map((l) => l.value)).toEqual([1_000_000, 26_000]);
    expect(worth?.total).toBe(1_026_000);
  });

  it("has nothing to show in VND without a rate", () => {
    expect(portfolioValue([held(5, 1, 1)], "VND", null)).toBeNull();
  });
});
