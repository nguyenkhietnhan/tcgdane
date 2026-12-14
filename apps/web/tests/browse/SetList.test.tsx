import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SetList } from "@/components/browse/SetList";

describe("SetList", () => {
  it("links each set to its page and shows date and card count", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ code: "sv1", name: "Scarlet & Violet", releaseDate: "2023-03-31", cardCount: 258 }]} />,
    );
    expect(html).toContain('href="/sets/sv1"');
    expect(html).toContain("2023-03-31");
    expect(html).toContain("258 cards");
  });

  it("leaves out the date when there is none and uses the singular", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ code: "x", name: "Mystery", releaseDate: null, cardCount: 1 }]} />,
    );
    expect(html).toContain("1 card<");
    expect(html).not.toContain("·");
  });

  it("encodes the code in the address", () => {
    const html = renderToStaticMarkup(
      <SetList sets={[{ code: "a b", name: "Odd", releaseDate: null, cardCount: 0 }]} />,
    );
    expect(html).toContain('href="/sets/a%20b"');
  });
});
