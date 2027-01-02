import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SetList } from "@/components/browse/SetList";

describe("SetList", () => {
  it("links each set to its page and shows date and card count", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ gameSlug: "pokemon", code: "sv1", name: "Scarlet & Violet", releaseDate: "2023-03-31", era: "Scarlet & Violet Series", logoUrl: "/media/l.webp", cardCount: 258 }]} />,
    );
    expect(html).toContain('href="/sets/pokemon/sv1"');
    expect(html).toContain("Mar 31, 2023");
    expect(html).toContain("sv1");
    expect(html).toContain("Scarlet &amp; Violet Series");
    expect(html).toContain('src="/media/l.webp"');
    expect(html).toContain("258 cards");
  });

  it("leaves out the date when there is none and uses the singular", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ gameSlug: "pokemon", code: "x", name: "Mystery", releaseDate: null, era: null, logoUrl: null, cardCount: 1 }]} />,
    );
    expect(html).toContain("x \u00b7 1 card<");
    expect(html).toContain("Other");
    expect(html).not.toContain("<img");
  });

  it("encodes the code in the address", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ gameSlug: "pokemon", code: "a b", name: "Odd", releaseDate: null, era: null, logoUrl: null, cardCount: 0 }]} />,
    );
    expect(html).toContain('href="/sets/pokemon/a%20b"');
  });

  it("gives two sets with the same code in different games their own addresses", () => {
    const html = renderToStaticMarkup(
      <SetList
        sets={[
          { gameSlug: "pokemon", code: "x1", name: "One", releaseDate: null, era: null, logoUrl: null, cardCount: 0 },
          { gameSlug: "other", code: "x1", name: "Two", releaseDate: null, era: null, logoUrl: null, cardCount: 0 },
        ]}
      />,
    );
    expect(html).toContain('href="/sets/pokemon/x1"');
    expect(html).toContain('href="/sets/other/x1"');
  });

  it("keeps the sets of an era under one heading", () => {
    const set = { gameSlug: "pokemon", releaseDate: null, logoUrl: null, cardCount: 0 };
    const html = renderToStaticMarkup(
      <SetList
        sets={[
          { ...set, code: "a", name: "A", era: "New" },
          { ...set, code: "b", name: "B", era: "New" },
          { ...set, code: "c", name: "C", era: "Old" },
        ]}
      />,
    );
    expect(html.match(/<h2/g)).toHaveLength(2);
    expect(html.indexOf(">New<")).toBeLessThan(html.indexOf(">Old<"));
  });
});
