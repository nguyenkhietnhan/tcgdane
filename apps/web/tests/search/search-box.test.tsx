import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SearchPanel, type PanelView } from "@/components/search/SearchPanel";

const noop = vi.fn();
const render = (view: PanelView) =>
  renderToStaticMarkup(
    <SearchPanel view={view} onPick={noop} onOpenResult={noop} onLeave={noop} onClear={noop} onRetry={noop} />,
  );

const full = {
  id: 7,
  name: "Pikachu",
  number: "025",
  rarity: "Common",
  imageUrl: "https://example.com/pikachu.webp",
  setName: "Base Set",
  setCode: "base1",
};

describe("SearchPanel results", () => {
  it("shows image, name, set, number and rarity", () => {
    const html = render({ kind: "results", results: [full] });
    expect(html).toContain('src="https://example.com/pikachu.webp"');
    expect(html).toContain("Pikachu");
    expect(html).toContain("Base Set");
    expect(html).toContain("#025");
    expect(html).toContain("Common");
    expect(html).toContain('href="/cards/7"');
  });

  it("shows a placeholder image and a blank rarity when the card has none", () => {
    const html = render({
      kind: "results",
      results: [{ ...full, imageUrl: null, rarity: null, number: null }],
    });
    expect(html).toContain('data-testid="image-placeholder"');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("#");
    expect(html).toContain("Pikachu");
  });
});

describe("SearchPanel callbacks", () => {
  it("the sets link in the no-results panel leaves without saving the search", () => {
    const onOpenResult = vi.fn();
    const onLeave = vi.fn();
    const element = SearchPanel({ view: { kind: "empty" }, onPick: noop, onOpenResult, onLeave, onClear: noop, onRetry: noop });
    const children = (element as { props: { children: Array<{ props?: { href?: string; onClick?: () => void } }> } }).props.children;
    children.find((child) => child?.props?.href === "/sets")?.props?.onClick?.();
    expect(onLeave).toHaveBeenCalledOnce();
    expect(onOpenResult).not.toHaveBeenCalled();
  });
});

describe("SearchPanel other states", () => {
  it("shows loading rows", () => {
    expect(render({ kind: "loading" }).match(/data-testid="loading-row"/g)).toHaveLength(3);
  });

  it("shows an error with a retry button", () => {
    const html = render({ kind: "error" });
    expect(html).toContain('role="alert"');
    expect(html).toContain(">Try again<");
  });

  it("shows the tip and the sets link when nothing matches", () => {
    const html = render({ kind: "empty" });
    expect(html).toContain("Try a shorter name or check the spelling");
    expect(html).toContain('href="/sets"');
  });

  it("lists recent searches with a clear action", () => {
    const html = render({ kind: "recent", recent: ["charizard", "pikachu"] });
    expect(html.indexOf("charizard")).toBeLessThan(html.indexOf("pikachu"));
    expect(html).toContain(">Clear<");
  });

  it("shows a short empty state when there are no recent searches", () => {
    const html = render({ kind: "recent", recent: [] });
    expect(html).toContain("No recent searches yet");
    expect(html).not.toContain(">Clear<");
  });
});

describe("SearchPanel prices (P-05)", () => {
  const priced = { ...full, price: { finish: "Holofoil", usd: 12.5, previousUsd: 10 } };

  it("shows the finish, the price and the change with its direction", () => {
    const html = render({ kind: "results", results: [priced] });
    expect(html).toContain("Holofoil");
    expect(html).toContain("$12.50");
    expect(html).toContain('data-direction="up"');
    expect(html).toContain("+$2.50 (+25.00%)");
    expect(html).not.toContain("Vietnamese dong");
  });

  it("shows dashes and no finish without a price", () => {
    const html = render({ kind: "results", results: [{ ...full, price: null }] });
    expect(html).toContain('data-testid="row-price">\u2014<');
    expect(html).toContain('data-testid="row-change">\u2014<');
  });

  it("shows VND with the converted note", () => {
    const html = render({ kind: "results", results: [priced], currency: "VND", vndRate: 25000 });
    expect(html).toContain("313,000 \u20ab");
    expect(html).toContain("+63,000 \u20ab (+25.00%)");
    expect(html).toContain("Prices are US market values converted to Vietnamese dong.");
  });
});
