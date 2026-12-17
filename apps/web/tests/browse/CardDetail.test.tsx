import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CardDetail } from "@/components/browse/CardDetail";
import type { CardDetailData } from "@/lib/browse/card";

const card: CardDetailData = {
  id: 5,
  name: "Pikachu",
  number: "25",
  rarity: "Common",
  imageUrl: "https://example.com/p.png",
  set: { gameSlug: "pokemon", code: "base 1", name: "Base Set" },
  variants: [
    { id: 1, finish: "Normal", language: "en", grade: null, checkedOn: "2026-12-16" },
    { id: 2, finish: "Holofoil", language: "en", grade: null, checkedOn: null },
  ],
};

const now = new Date("2026-12-17T12:00:00Z");
const render = (data: CardDetailData, at = now) => renderToStaticMarkup(<CardDetail card={data} now={at} />);

describe("CardDetail", () => {
  it("shows image, name, number, rarity and every variant", () => {
    const html = render(card);
    expect(html).toContain('src="https://example.com/p.png"');
    expect(html).toContain("Pikachu");
    expect(html).toContain("25");
    expect(html).toContain("Common");
    expect(html).toContain("Normal · en");
    expect(html).toContain("Holofoil · en");
  });

  it("links the set name to its set page", () => {
    expect(render(card)).toContain('href="/sets/pokemon/base%201"');
  });

  it("shows each variant's last updated date or Insufficient data, with no amounts", () => {
    const html = render(card);
    expect(html).toContain("Normal · en: Last updated Dec 16, 2026");
    expect(html).toContain("Holofoil · en: Insufficient data");
    expect(html).not.toContain("Stale");
    expect(html).not.toContain("$");
    expect(html).not.toContain("Prices coming soon");
  });

  it("marks a price older than 48 hours as Stale and keeps its date", () => {
    const html = render(card, new Date("2026-12-19T00:00:00Z"));
    expect(html).toMatch(/Normal · en: Last updated Dec 16, 2026 <span[^>]*>Stale<\/span>/);
    expect(html.match(/>Stale</g)).toHaveLength(1);
  });

  it("copes with a missing image, number and rarity, and with no variants", () => {
    const html = render({ ...card, imageUrl: null, number: null, rarity: null, variants: [] });
    expect(html).not.toContain("<img");
    expect(html).toContain("No image available");
    expect(html).not.toContain("null");
    expect(html).not.toContain("Number");
    expect(html).not.toContain("Rarity");
    expect(html).toContain("This card has no variants.");
    expect(html).toContain("Insufficient data");
  });

  it("shows a grade when a variant has one", () => {
    const html = render({ ...card, variants: [{ id: 3, finish: "Holofoil", language: "en", grade: "PSA 9", checkedOn: null }] });
    expect(html).toContain("Holofoil · en · PSA 9");
  });

  it("notes that VND prices are converted US values, only when VND is chosen", () => {
    const note = "Prices are US market values converted to Vietnamese dong.";
    expect(renderToStaticMarkup(<CardDetail card={card} now={now} currency="VND" />)).toContain(note);
    expect(render(card)).not.toContain(note);
  });
});
