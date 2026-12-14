import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CardGrid } from "@/components/browse/CardGrid";

describe("CardGrid", () => {
  it("links a card to its page and shows image, name, number and rarity", () => {
    const html = renderToStaticMarkup(
      <CardGrid cards={[{ id: 7, name: "Pikachu", number: "025", rarity: "Common", imageUrl: "https://example.com/p.png" }]} />,
    );
    expect(html).toContain('href="/cards/7"');
    expect(html).toContain('src="https://example.com/p.png"');
    expect(html).toContain("Pikachu");
    expect(html).toContain("#025");
    expect(html).toContain("Common");
  });

  it("copes with a missing image, number and rarity", () => {
    const html = renderToStaticMarkup(
      <CardGrid cards={[{ id: 8, name: "Mystery", number: null, rarity: null, imageUrl: null }]} />,
    );
    expect(html).toContain("Mystery");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("null");
    expect(html).not.toContain("#");
  });
});
