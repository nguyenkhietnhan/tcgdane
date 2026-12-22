import type { SupabaseClient } from "@supabase/supabase-js";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HoldingList, NO_TOTAL_MESSAGE } from "@/components/portfolio/HoldingList";
import { type Holding, type HoldingRow, listHoldings } from "@/lib/portfolio/holdings";

const row = (id: number, sources: [string, string][]): HoldingRow => ({
  id: `h${id}`,
  condition: "NM",
  quantity: 2,
  purchase_date: "2026-01-10",
  cost_usd: "10.00",
  cost_vnd: "260000.00",
  cost_currency: "USD",
  override_usd: null,
  override_vnd: null,
  override_currency: null,
  variant: {
    id,
    finish: "Normal",
    language: "en",
    grade_company: null,
    grade_value: null,
    price_check: sources.map(([source, last_checked_on]) => ({ source, last_checked_on })),
    product: { id: 100 + id, name: `Card ${id}`, number: "4", card_set: { name: "Base" } },
  },
});

/** Serves `rows` in pages and one price point for each asked variant of the asked source. */
function client(rows: HoldingRow[], asked: string[] = []) {
  return {
    from: (table: string) => {
      let ids: number[] = [];
      let range: [number, number] = [0, 0];
      let source = "";
      const builder: Record<string, unknown> = {
        then: (resolve: (value: unknown) => void) =>
          resolve({
            error: null,
            data:
              table === "holding"
                ? rows.slice(range[0], range[1] + 1)
                : ids.map((id) => ({ id, price_point: [{ source, market_price_usd: "12.34" }] })),
          }),
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        eq: (column: string, value: string) => {
          if (column === "price_point.source") {
            source = value;
            asked.push(value);
          }
          return builder;
        },
        in: (_: string, values: number[]) => {
          ids = values;
          return builder;
        },
        range: (from: number, to: number) => {
          range = [from, to];
          return builder;
        },
      };
      return builder;
    },
  } as unknown as SupabaseClient;
}

describe("listHoldings", () => {
  it("reads every page and prices each variant from its newest source", async () => {
    const rows = Array.from({ length: 1001 }, (_, i) => row(i + 1, [["old", "2026-01-01"], ["new", "2026-01-02"]]));
    rows.push(row(5000, []));
    const asked: string[] = [];
    const holdings = await listHoldings(client(rows, asked), "p");
    expect(holdings).toHaveLength(1002);
    expect(holdings[0]).toMatchObject({
      cardName: "Card 1",
      setName: "Base",
      variant: "Normal · en",
      cost: { usd: 10, vnd: 260_000, currency: "USD" },
      override: null,
      priceUsd: 12.34,
    });
    expect(holdings.at(-1)?.priceUsd).toBeNull();
    expect(new Set(asked)).toEqual(new Set(["new"]));
  });
});

describe("HoldingList", () => {
  const holding: Holding = {
    id: "h1",
    cardId: 101,
    cardName: "Card 1",
    cardNumber: "4",
    setName: "Base",
    variant: "Normal · en",
    condition: "NM",
    quantity: 2,
    purchaseDate: "2026-01-10",
    cost: { usd: 10, vnd: 260_000, currency: "USD" },
    override: null,
    priceUsd: 12.34,
  };
  const render = (holdings: Holding[], currency: "USD" | "VND" = "USD", vndRate: number | null = null) =>
    renderToStaticMarkup(<HoldingList portfolioId="p1" name="Main" holdings={holdings} currency={currency} vndRate={vndRate} />);

  it("shows the total and the saved cost in USD", () => {
    const html = render([holding]);
    expect(html).toContain("Total value: $24.68");
    expect(html).toContain("$10.00");
    // No card link while collections and the catalog are in different databases (SCRUM-124).
    expect(html).not.toContain('href="/cards/');
    expect(html).not.toContain("no price");
  });

  it("converts the total at today's rate and shows the saved VND cost", () => {
    const html = render([holding], "VND", 26_000);
    expect(html).toContain("Total value: 642,000 ₫");
    expect(html).toContain("260,000 ₫");
    expect(html).toContain("converted to Vietnamese dong");
  });

  it("marks a manual price and uses it in the total (SCRUM-36)", () => {
    const own = { usd: 15, vnd: 390_000, currency: "USD" as const };
    const html = render([{ ...holding, priceUsd: null, override: own }]);
    expect(html).toContain("Manual price: $15.00");
    expect(html).toContain("Total value: $30.00");
    expect(html).not.toContain("no price");
    expect(render([holding])).not.toContain("Manual price");
  });

  it("shows no total without a rate", () => {
    expect(render([holding], "VND")).toContain(NO_TOTAL_MESSAGE);
  });

  it("shows each holding's value and gain/loss, and the portfolio's", () => {
    const html = render([{ ...holding, cost: { usd: 10, vnd: 250_000, currency: "USD" } }]);
    expect(html).toContain("$24.68");
    expect(html).toContain("+$4.68 (+23.40%)");
    expect(html).toContain('data-testid="portfolio-gain"');
    expect(html).not.toContain("covers");
  });

  it("says which holdings the gain/loss covers, and shows none without a cost or a price", () => {
    const some = render([holding, { ...holding, id: "h2", cost: null }, { ...holding, id: "h3", priceUsd: null }]);
    expect(some).toContain("Gain/loss covers 1 of 3 holdings.");
    const none = render([{ ...holding, cost: null }]);
    expect(none).not.toContain("Gain/loss");
    expect(none).not.toContain("gain/loss");
  });

  it("shows no value or gain/loss in VND without a rate", () => {
    const html = render([holding, { ...holding, id: "h2", priceUsd: null }], "VND");
    expect(html).not.toContain("converted to Vietnamese dong");
    expect(html).not.toContain("count as zero");
    expect(html).not.toContain("counts as zero");
    expect(html).not.toContain("Value:");
    expect(html).not.toContain("Gain/loss");
  });

  it("says how many holdings have no price, and when there is nothing", () => {
    expect(render([holding, { ...holding, id: "h2", priceUsd: null, cost: null }])).toContain(
      "1 holding has no price and counts as zero.",
    );
    expect(render([])).toContain("Nothing is in this portfolio yet.");
  });
});
