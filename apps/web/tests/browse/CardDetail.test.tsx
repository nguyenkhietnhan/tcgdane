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
  set: { gameSlug: "pokemon", code: "base 1", name: "Base Set", releaseDate: null },
  variants: [
    { id: 1, finish: "Normal", language: "en", grade: null, checkedOn: "2026-12-16", source: "tcgcsv", price: { end: "2026-12-16", points: [{ date: "2026-10-01", usd: 10 }, { date: "2026-12-10", usd: 12.34 }] } },
    { id: 2, finish: "Holofoil", language: "en", grade: null, checkedOn: null, source: null, price: null },
  ],
};

const now = new Date("2026-12-17T12:00:00Z");
const render = (data: CardDetailData, at = now) => renderToStaticMarkup(<CardDetail card={data} now={at} />);

describe("CardDetail", () => {
  it("shows image, name, number, rarity and a tile for every printing", () => {
    const html = render(card);
    expect(html).toContain('src="https://example.com/p.png"');
    expect(html).toContain("Pikachu");
    expect(html).toContain("25");
    expect(html).toContain("Common");
    expect(html.match(/data-testid="variant"/g)).toHaveLength(2);
    expect(html).toContain("Normal");
    expect(html).toContain("Holofoil");
    expect(html).toContain("$12.34");
    expect(html).toContain("\u2014");
  });

  it("links the set name to its set page", () => {
    expect(render(card)).toContain('href="/sets/pokemon/base%201"');
  });

  it("selects the first priced printing and shows its price, change, source and date", () => {
    const html = render({ ...card, variants: [card.variants[1], card.variants[0]] });
    expect(html).toMatch(/<input[^>]*checked=""[^>]*value="1"|<input[^>]*value="1"[^>]*checked=""/);
    expect(html).toContain("24h change");
    expect(html).toContain("Source: TCGplayer prices via TCGCSV");
    expect(html).toContain("Last updated Dec 16, 2026");
    expect(html).not.toContain("Stale");
  });

  it("marks a price older than 48 hours as Stale and keeps its date", () => {
    const html = render(card, new Date("2026-12-19T00:00:00Z"));
    expect(html).toMatch(/Last updated Dec 16, 2026 <span[^>]*>Stale<\/span>/);
    expect(html.match(/>Stale</g)).toHaveLength(1);
  });

  it("says Insufficient data for a printing that never had a price", () => {
    const html = render({ ...card, variants: [card.variants[1]] });
    expect(html).toContain("Insufficient data");
    expect(html).toContain("No price history for this printing yet.");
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
    expect(html).not.toContain("Price history");
  });

  it("shows a grade when a variant has one", () => {
    const html = render({ ...card, variants: [{ id: 3, finish: "Holofoil", language: "en", grade: "PSA 9", checkedOn: null, source: null, price: null }] });
    expect(html).toContain("Holofoil \u00b7 PSA 9");
  });

  it("notes that VND prices are converted US values, only when VND is chosen", () => {
    const note = "Prices are US market values converted to Vietnamese dong.";
    expect(renderToStaticMarkup(<CardDetail card={card} now={now} currency="VND" />)).toContain(note);
    expect(render(card)).not.toContain(note);
  });

  const renderVnd = (vndRate: number | null) =>
    renderToStaticMarkup(<CardDetail card={card} now={now} currency="VND" vndRate={vndRate} />);

  it("converts the price and the chart to VND at one rate, rounded to 1,000", () => {
    const html = renderVnd(26000);
    expect(html).toContain("321,000 \u20ab");
    expect(html).toContain("Lowest 260,000 \u20ab, highest 321,000 \u20ab.");
    expect(html).not.toContain("$");
  });

  it("shows no amounts and no chart with VND and no rate, and says so", () => {
    const html = renderVnd(null);
    expect(html).toContain("Prices in VND are unavailable right now.");
    expect(html).toContain("Last updated Dec 16, 2026");
    expect(html).not.toContain("\u20ab");
    expect(html).not.toContain("$");
    expect(html).not.toContain("Price history");
  });

  it("offers 1W, 1M, 3M and All, with 1M selected", () => {
    const html = render(card);
    for (const key of ["1W", "1M", "3M", "All"]) expect(html).toContain(`value="${key}"`);
    expect(html).toMatch(/<input[^>]*checked=""[^>]*value="1M"|<input[^>]*value="1M"[^>]*checked=""/);
    expect(html).toContain("Normal \u00b7 en, Nov 16, 2026 $10.00 to Dec 16, 2026 $12.34. Lowest $10.00, highest $12.34.");
  });

  it("says not enough history when the range starts before the first price", () => {
    const short = { ...card, variants: [{ ...card.variants[0], price: { end: "2026-12-16", points: [{ date: "2026-12-10", usd: 2 }] } }] };
    const html = render(short);
    expect(html).toContain("not enough history");
    expect(html).not.toContain("<svg");
  });
});
