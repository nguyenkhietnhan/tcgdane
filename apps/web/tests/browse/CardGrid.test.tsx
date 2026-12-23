import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CardGrid } from "@/components/browse/CardGrid";
import type { CardSummary } from "@/lib/cards/card";

vi.mock("@/app/cards/[id]/actions", () => ({ quickAdd: async () => ({ status: "signed_out" }) }));

const card: CardSummary = {
  id: 7,
  name: "Pikachu",
  number: "025",
  setName: "Base Set",
  rarity: "Common",
  imageUrl: "https://example.com/p.png",
  price: { finish: "Normal", usd: 4, previousUsd: null, checkedOn: "2026-12-22" },
  printing: { id: 3, finish: "Normal" },
};
const now = new Date("2026-12-23T12:00:00Z");

describe("CardGrid", () => {
  it("shows each card as the shared tile", () => {
    const html = renderToStaticMarkup(<CardGrid cards={[card]} now={now} />);
    for (const text of ["Pikachu", "#025", "Common", "$4.00", "Add Pikachu to your portfolio"]) expect(html).toContain(text);
    expect(html).toContain('href="/cards/7"');
    expect(html).toContain('src="https://example.com/p.png"');
  });

  it("copes with a card without an image or a price", () => {
    const html = renderToStaticMarkup(
      <CardGrid cards={[{ ...card, imageUrl: null, number: null, rarity: null, price: null, printing: null }]} now={now} />,
    );
    expect(html).not.toContain("<img");
    expect(html).not.toContain("null");
  });
});
