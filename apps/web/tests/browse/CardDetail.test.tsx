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
    { id: 1, finish: "Normal", language: "en", grade: null },
    { id: 2, finish: "Holofoil", language: "en", grade: null },
  ],
};

describe("CardDetail", () => {
  it("shows image, name, number, rarity and every variant", () => {
    const html = renderToStaticMarkup(<CardDetail card={card} />);
    expect(html).toContain('src="https://example.com/p.png"');
    expect(html).toContain("Pikachu");
    expect(html).toContain("25");
    expect(html).toContain("Common");
    expect(html).toContain("Normal · en");
    expect(html).toContain("Holofoil · en");
  });

  it("links the set name to its set page", () => {
    expect(renderToStaticMarkup(<CardDetail card={card} />)).toContain('href="/sets/pokemon/base%201"');
  });

  it("has a Prices placeholder with no figures", () => {
    const html = renderToStaticMarkup(<CardDetail card={card} />);
    expect(html).toContain("Prices");
    expect(html).toContain("Prices coming soon");
    expect(html).not.toContain("$");
  });

  it("copes with a missing image, number and rarity, and with no variants", () => {
    const html = renderToStaticMarkup(
      <CardDetail card={{ ...card, imageUrl: null, number: null, rarity: null, variants: [] }} />,
    );
    expect(html).not.toContain("<img");
    expect(html).toContain("No image available");
    expect(html).not.toContain("null");
    expect(html).not.toContain("Number");
    expect(html).not.toContain("Rarity");
    expect(html).toContain("This card has no variants.");
  });

  it("shows a grade when a variant has one", () => {
    const html = renderToStaticMarkup(
      <CardDetail card={{ ...card, variants: [{ id: 3, finish: "Holofoil", language: "en", grade: "PSA 9" }] }} />,
    );
    expect(html).toContain("Holofoil · en · PSA 9");
  });
});
