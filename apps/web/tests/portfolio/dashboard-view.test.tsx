import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Dashboard, NO_DASHBOARD_MESSAGE } from "@/components/portfolio/Dashboard";
import type { DashboardHolding } from "@/lib/portfolio/dashboard";

const holding = (points: [string, number][]): DashboardHolding => ({
  variantId: 1,
  quantity: 2,
  cost: { usd: 8, vnd: 200_000, currency: "USD" },
  override: null,
  price: { end: "2026-12-19", points: points.map(([date, usd]) => ({ date, usd })) },
});

const render = (holdings: DashboardHolding[], currency: "USD" | "VND" = "USD") =>
  renderToStaticMarkup(<Dashboard holdings={holdings} currency={currency} vndRate={null} today="2026-12-19" />);

describe("Dashboard", () => {
  it("shows total, gain/loss and the 1M chart with every range", () => {
    const html = render([holding([["2026-01-01", 10]])]);
    expect(html).toContain("Total value: $20.00");
    expect(html).toContain("Total gain/loss: +$4.00 (+25.00%)");
    for (const range of ["1D", "7D", "1M", "3M", "6M"]) expect(html).toContain(`value="${range}"`);
    expect(html).toMatch(/checked="" value="1M"/);
    expect(html).toContain("Lowest $20.00, highest $20.00.");
  });

  it("says not enough history but keeps the totals", () => {
    const html = render([holding([["2026-12-10", 10]])]);
    expect(html).toContain("not enough history");
    expect(html).toContain("Total value: $20.00");
    expect(html).not.toContain("<svg");
  });

  it("prompts a new collector to add a first card, without figures", () => {
    const html = render([]);
    expect(html).toContain("add your first one");
    expect(html).toContain('href="/sets"');
    expect(html).not.toMatch(/value="|gain|Total/);
  });

  it("shows no amounts in VND without a rate", () => {
    const html = render([holding([["2026-01-01", 10]])], "VND");
    expect(html).toContain(NO_DASHBOARD_MESSAGE);
    expect(html).not.toContain("₫");
  });
});
