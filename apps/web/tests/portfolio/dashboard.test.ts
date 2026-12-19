import { describe, expect, it } from "vitest";
import { buildDashboard, type DashboardHolding, HISTORY_DAYS } from "@/lib/portfolio/dashboard";

const holding = (over: Partial<DashboardHolding> = {}): DashboardHolding => ({
  variantId: 1,
  quantity: 2,
  cost: null,
  override: null,
  price: {
    end: "2026-12-19",
    points: [
      { date: "2026-01-01", usd: 10 },
      { date: "2026-12-19", usd: 12 },
    ],
  },
  ...over,
});

const build = (holdings: DashboardHolding[], currency: "USD" | "VND" = "USD", rate: number | null = null) =>
  buildDashboard(holdings, currency, rate, "2026-12-20")!;

describe("buildDashboard", () => {
  it("prices the holdings owned now on each day, ending at the total", () => {
    const data = build([holding(), holding({ quantity: 1 })]);
    expect(data.series).toHaveLength(HISTORY_DAYS + 1);
    expect(data.series.at(-1)).toEqual({ date: "2026-12-19", value: 36, checked: true });
    expect(data.series.at(-8)).toEqual({ date: "2026-12-12", value: 30, checked: true });
    expect(data.total).toBe(36);
    expect(data.from).toBe(data.series[0].date);
  });

  it("covers gain/loss over holdings with a cost and a value", () => {
    const data = build([
      holding({ cost: { usd: 8, vnd: 200_000, currency: "USD" } }),
      holding({ variantId: 2, price: null }),
    ]);
    expect(data.gain).toEqual({ amount: 8, percent: 50 });
    expect(data).toMatchObject({ included: 1, holdings: 2, unpriced: 1, total: 24 });
  });

  it("counts a manual price on every day, without any history", () => {
    const data = build([holding({ override: { usd: 50, vnd: 1_300_000, currency: "USD" }, price: null })]);
    expect(data.total).toBe(100);
    expect(new Set(data.series.map((d) => d.value))).toEqual(new Set([100]));
    expect(data.series.at(-1)!.date).toBe("2026-12-20");
    expect(data.from).toBe(data.series[0].date);
  });

  it("starts history at the latest first price of any market-priced holding", () => {
    const data = build([
      holding(),
      holding({ variantId: 2, price: { end: "2026-12-18", points: [{ date: "2026-12-09", usd: 5 }] } }),
    ]);
    expect(data.from).toBe("2026-12-09");
    // The variant checked earlier keeps its last price.
    expect(data.series.at(-1)!.value).toBe(34);
  });

  it("has no history when nothing has a price", () => {
    const data = build([holding({ price: null })]);
    expect(data.from).toBeNull();
    expect(data.total).toBe(0);
  });

  it("converts market prices at the rate and keeps saved dong", () => {
    const data = build(
      [
        holding({ cost: { usd: 8, vnd: 190_000, currency: "USD" } }),
        holding({ variantId: 2, quantity: 1, override: { usd: 1, vnd: 30_000, currency: "VND" }, price: null }),
      ],
      "VND",
      25_000,
    );
    expect(data.total).toBe(630_000);
    expect(data.series.at(-1)!.value).toBe(630_000);
    expect(data.series[0].value).toBe(530_000);
    expect(data.gain!.amount).toBe(220_000);
  });

  it("shows nothing in VND without a rate", () => {
    expect(buildDashboard([holding()], "VND", null, "2026-12-20")).toBeNull();
  });

  it("marks a day that any held variant missed, but never the last one", () => {
    const run = (dates: string[]) => ({ since: "2026-12-10", dates });
    const points = [{ date: "2026-01-01", usd: 1 }];
    const data = build([
      holding({ price: { end: "2026-12-19", points, checked: run(["2026-12-17", "2026-12-18"]) } }),
      holding({ variantId: 2, price: { end: "2026-12-19", points, checked: run(["2026-12-17"]) } }),
    ]);
    const unchecked = data.series.filter((d) => !d.checked).map((d) => d.date);
    expect(unchecked).toContain("2026-12-16");
    expect(unchecked).not.toContain("2026-12-17");
    expect(unchecked).not.toContain("2026-12-19");
    expect(unchecked).not.toContain("2026-12-09");
  });
});
