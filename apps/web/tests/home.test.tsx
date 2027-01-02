import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { HomeTotals, NO_TOTALS_MESSAGE } from "@/components/home/HomeTotals";
import type { DashboardHolding } from "@/lib/portfolio/dashboard";

vi.mock("@/app/cards/[id]/actions", () => ({ quickAdd: async () => ({ status: "signed_out" }) }));

const { default: Home } = await import("@/app/page");

const holding: DashboardHolding = {
  variantId: 1,
  quantity: 2,
  cost: { usd: 3, vnd: 75000, currency: "USD" },
  override: { usd: 5, vnd: 125000, currency: "USD" },
  price: null,
};
const totals = (holdings: DashboardHolding[], currency: "USD" | "VND" = "USD") =>
  renderToStaticMarkup(<HomeTotals holdings={holdings} currency={currency} vndRate={null} today="2026-12-23" />);

describe("home", () => {
  it("has the greeting, a search that goes to Explore and popular chips", () => {
    const html = renderToStaticMarkup(<Home searchParams={Promise.resolve({})} />);
    expect(html).toContain("Welcome to TCG Dane");
    expect(html).toContain('action="/explore"');
    expect(html).toContain('name="q"');
    expect(html).toContain('href="/explore?q=Charizard"');
    expect(html).not.toContain("Total value");
  });

  it("shows total value and profit/loss", () => {
    const html = totals([holding]);
    expect(html).toContain("$10.00");
    expect(html).toContain("+$4.00");
    expect(html).toContain('href="/portfolio"');
  });

  it("shows no figures for an empty collection", () => {
    const html = totals([]);
    expect(html).toContain("empty");
    expect(html).not.toContain("Total value");
  });

  it("says when VND values are unavailable", () => {
    expect(totals([holding], "VND")).toContain(NO_TOTALS_MESSAGE);
  });
});
