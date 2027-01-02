import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CardRow } from "@/components/cards/CardRow";
import { CardTile } from "@/components/cards/CardTile";
import { type CardSummary, shownRarity } from "@/lib/cards/card";
import { quickAddInput } from "@/lib/portfolio/quick-add";
import { cardOffer } from "@/lib/search/price";

vi.mock("@/app/cards/[id]/actions", () => ({ quickAdd: async () => ({ status: "signed_out" }) }));

const now = new Date("2026-12-23T12:00:00Z");
const card: CardSummary = {
  id: 7,
  name: "Pikachu",
  number: "58",
  setName: "Base Set",
  rarity: "Common",
  imageUrl: "/media/p.png",
  price: { finish: "Normal", usd: 4.85, previousUsd: 2.6, checkedOn: "2026-12-22" },
  printing: { id: 3, finish: "Normal" },
};
const tile = (over: Partial<CardSummary> = {}) => renderToStaticMarkup(<CardTile card={{ ...card, ...over }} now={now} />);

describe("card tile", () => {
  it("shows the card, its price, the change with a marker and the add button", () => {
    const html = tile();
    for (const text of ["Pikachu", "#58", "Base Set \u00b7 Common", "$4.85", "\u25b2", "+$2.25", "Normal"]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('href="/cards/7"');
    expect(html).toContain('aria-label="Add Pikachu to your portfolio"');
    expect(html).not.toContain("Stale");
  });

  it("marks a fall", () => {
    const html = tile({ price: { ...card.price!, previousUsd: 6 } });
    expect(html).toContain("\u25bc");
    expect(html).toContain('data-direction="down"');
  });

  it("marks a price older than 48 hours", () => {
    expect(tile({ price: { ...card.price!, checkedOn: "2026-12-19" } })).toContain("Stale");
  });

  it("shows a dash without a price, a placeholder without an image and never None", () => {
    const html = tile({ price: null, imageUrl: null, rarity: "None" });
    expect(html).toContain("\u2014");
    expect(html).toContain('aria-label="No image available"');
    expect(html).not.toContain("None");
    expect(html).not.toContain("<img");
  });

  it("has no add button for a card without printings", () => {
    expect(tile({ printing: null })).not.toContain("<button");
  });

  it("converts to dong", () => {
    const html = renderToStaticMarkup(<CardTile card={card} now={now} currency="VND" vndRate={25_000} />);
    expect(html).toContain("121,000");
  });
});

describe("card row", () => {
  const row = (owned?: number) => renderToStaticMarkup(<CardRow card={card} now={now} owned={owned} />);

  it("adds the quantity owned, only when there is one", () => {
    expect(row(3)).toContain("Qty 3");
    expect(row()).not.toContain("Qty");
    expect(row(0)).not.toContain("Qty");
  });
});

describe("card rules", () => {
  const variant = (id: number, finish: string, priced: boolean) => ({
    id,
    finish,
    language: "en",
    graded: false,
    checks: priced ? [{ source: "tcgcsv", last_checked_on: "2026-12-22" }] : [],
    points: priced ? [{ source: "tcgcsv", effective_date: "2026-12-22", market_price_usd: 2 }] : [],
  });

  it("hides only the rarity None", () => {
    expect(shownRarity("None")).toBeNull();
    expect(shownRarity(null)).toBeNull();
    expect(shownRarity("Rare")).toBe("Rare");
  });

  it("offers the first priced printing, else the first one", () => {
    expect(cardOffer([variant(1, "Normal", false), variant(2, "Holofoil", true)]).printing?.id).toBe(2);
    expect(cardOffer([variant(2, "Holofoil", false), variant(1, "Normal", false)])).toEqual({
      price: null,
      printing: { id: 1, finish: "Normal" },
    });
    expect(cardOffer([])).toEqual({ price: null, printing: null });
  });

  it("adds one NM copy dated today, with no cost", () => {
    expect(quickAddInput("p", 3, "2026-12-23")).toMatchObject({
      variantId: "3",
      condition: "NM",
      quantity: "1",
      purchaseDate: "2026-12-23",
      cost: "",
    });
  });
});
