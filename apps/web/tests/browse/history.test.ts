import { describe, expect, it } from "vitest";
import { currentUsd, dailySeries, RANGES, variantPrice } from "@/lib/browse/history";

const point = (effective_date: string, market_price_usd: number | string, source = "a") => ({ source, effective_date, market_price_usd });
const check = (last_checked_on: string, source = "a") => ({ source, last_checked_on });

describe("variantPrice", () => {
  it("uses only the source checked most recently, oldest point first", () => {
    const price = variantPrice(
      [check("2026-12-01", "a"), check("2026-12-10", "b")],
      [point("2026-12-09", "3.50", "b"), point("2026-11-30", 9, "a"), point("2026-12-02", 2, "b")],
    );
    expect(price).toEqual({ end: "2026-12-10", points: [{ date: "2026-12-02", usd: 2 }, { date: "2026-12-09", usd: 3.5 }] });
    expect(currentUsd(price!)).toBe(3.5);
  });

  it("breaks a tie by source name", () => {
    const price = variantPrice([check("2026-12-10", "b"), check("2026-12-10", "a")], [point("2026-12-01", 1, "a"), point("2026-12-01", 2, "b")]);
    expect(currentUsd(price!)).toBe(1);
  });

  it("is null without a check, or without a price from the chosen source", () => {
    expect(variantPrice([], [point("2026-12-01", 1)])).toBeNull();
    expect(variantPrice([check("2026-12-10")], [])).toBeNull();
    expect(variantPrice([check("2026-12-10", "b")], [point("2026-12-01", 1, "a")])).toBeNull();
  });
});

describe("dailySeries", () => {
  const price = { end: "2026-03-02", points: [{ date: "2026-01-31", usd: 1 }, { date: "2026-02-28", usd: 2 }] };

  it("offers 1, 7, 30, 90 and 180 days", () => {
    expect(RANGES.map((r) => [r.key, r.days])).toEqual([["1D", 1], ["7D", 7], ["1M", 30], ["3M", 90], ["6M", 180]]);
  });

  it("gives each day the last price on or before it, across a month end", () => {
    expect(dailySeries(price, 3)).toEqual([
      { date: "2026-02-27", usd: 1 },
      { date: "2026-02-28", usd: 2 },
      { date: "2026-03-01", usd: 2 },
      { date: "2026-03-02", usd: 2 },
    ]);
  });

  it("is enough when the first price is exactly on the first day, not one day later", () => {
    expect(dailySeries(price, 30)?.[0]).toEqual({ date: "2026-01-31", usd: 1 });
    expect(dailySeries(price, 31)).toBeNull();
  });

  it("is never enough with a price on the end date only", () => {
    const one = { end: "2026-03-02", points: [{ date: "2026-03-02", usd: 1 }] };
    for (const { days } of RANGES) expect(dailySeries(one, days)).toBeNull();
  });
});
