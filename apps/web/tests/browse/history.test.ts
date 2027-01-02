import { describe, expect, it } from "vitest";
import { CARD_RANGES, chartSeries, checkedDays, currentUsd, dailySeries, RANGES, variantPrice } from "@/lib/browse/history";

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

describe("recorded price runs", () => {
  const run = (data_date: string, source = "a") => ({ source, data_date });
  const points = [point("2026-01-01", 5), point("2026-01-07", 6)];
  // The flags of Jan 3 to 10.
  const flags = (runs: { source: string; data_date: string }[]) => {
    const price = variantPrice([check("2026-01-10")], points, runs)!;
    return checkedDays(price, dailySeries(price, 7)!);
  };

  it("keeps the chosen source's first date and all its recorded dates", () => {
    const price = variantPrice([check("2026-12-10")], points, [run("2026-12-09"), run("2026-01-02"), run("2026-12-08", "b")]);
    expect(price?.checked).toEqual({ since: "2026-01-02", dates: ["2026-01-02", "2026-12-09"] });
  });

  it("is absent when the source has no recorded date", () => {
    expect(variantPrice([check("2026-01-10")], points, [run("2026-01-05", "b")])).not.toHaveProperty("checked");
    expect(flags([])).toEqual(Array(8).fill(true));
  });

  it("counts recorded days, days with a saved price and the last checked date", () => {
    expect(flags([run("2026-01-02"), run("2026-01-05")])).toEqual([false, false, true, false, true, false, false, true]);
  });

  it("counts days before recording started", () => {
    expect(flags([run("2026-01-06")])).toEqual([true, true, true, true, true, false, false, true]);
  });
});

describe("the card page's ranges", () => {
  it("are 1W, 1M, 3M and the whole history", () => {
    expect(CARD_RANGES.map((r) => [r.key, r.days])).toEqual([["1W", 7], ["1M", 30], ["3M", 90], ["All", null]]);
  });

  it("make All start at the first saved price", () => {
    const price = variantPrice([check("2026-01-10")], [point("2025-01-10", 1), point("2026-01-01", 2)])!;
    const series = chartSeries(price, null, null)!;
    expect(series).toHaveLength(366);
    expect(series[0]).toEqual({ date: "2025-01-10", usd: 1 });
    expect(series.at(-1)).toEqual({ date: "2026-01-10", usd: 2 });
  });

  it("make a single day of history one point", () => {
    const price = variantPrice([check("2026-01-10")], [point("2026-01-10", 3)])!;
    expect(chartSeries(price, null, null)).toEqual([{ date: "2026-01-10", usd: 3 }]);
  });
});

describe("the chart and the set's release", () => {
  // 49.99 before release, 2.28 from the release day on.
  const price = variantPrice(
    [check("2026-03-20")],
    [point("2026-03-01", 49.99), point("2026-03-09", 43.72), point("2026-03-10", 2.28), point("2026-03-15", 3)],
  )!;

  it("starts All at the release date and drops the earlier prices", () => {
    const series = chartSeries(price, null, "2026-03-10")!;
    expect(series[0]).toEqual({ date: "2026-03-10", usd: 2.28 });
    expect(Math.max(...series.map((p) => p.usd))).toBe(3);
  });

  it("counts a price still in force at release from that day", () => {
    expect(chartSeries(price, null, "2026-03-05")![0]).toEqual({ date: "2026-03-05", usd: 49.99 });
  });

  it("says not enough history for a range reaching back before release", () => {
    expect(chartSeries(price, 7, "2026-03-10")).toHaveLength(8);
    expect(chartSeries(price, 30, "2026-03-10")).toBeNull();
  });

  it("has nothing before the release", () => {
    expect(chartSeries(price, null, "2026-04-01")).toBeNull();
  });

  it("keeps the whole history without a release date, or with an earlier one", () => {
    expect(chartSeries(price, null, null)![0]).toEqual({ date: "2026-03-01", usd: 49.99 });
    expect(chartSeries(price, null, "2026-01-01")![0]).toEqual({ date: "2026-03-01", usd: 49.99 });
  });
});
