import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/portfolio/actions", () => ({}));

import { PortfolioManager } from "@/components/portfolio/PortfolioManager";

const main = { id: "1", name: "Main", holdings: 0, isDefault: true };
const binder = { id: "2", name: "Binder", holdings: 1, isDefault: false };
const items = (html: string) => html.split('data-testid="portfolio-row"').slice(1);

describe("PortfolioManager", () => {
  it("lists portfolios with the create form", () => {
    const html = renderToStaticMarkup(<PortfolioManager portfolios={[main, binder]} />);
    expect(html).toContain("Portfolios</h1>");
    expect(html).toContain("Create portfolio");
    expect(items(html)[1]).toContain("1 holding<");
  });

  it("offers no Delete for the default, which is marked", () => {
    const [first, second] = items(
      renderToStaticMarkup(<PortfolioManager portfolios={[main, binder]} />),
    );
    expect(first).toContain(">Default<");
    expect(first).toContain(">Rename<");
    expect(first).not.toContain(">Delete<");
    expect(second).toContain(">Delete<");
  });

  it("says so when there are none", () => {
    const html = renderToStaticMarkup(<PortfolioManager portfolios={[]} />);
    expect(html).toContain("You have no portfolios yet.");
    expect(html).toContain("Create portfolio");
  });

  it("shows each collection's value and profit/loss, with a note about missing prices", () => {
    const html = renderToStaticMarkup(
      <PortfolioManager portfolios={[main, binder]} figures={{ "2": { value: "$10.00", gain: "+$4.00" } }} unpriced={1} />,
    );
    const [first, second] = items(html);
    expect(first).toContain("\u2014");
    expect(second).toContain("$10.00");
    expect(second).toContain("+$4.00");
    expect(html).toContain("left out of");
  });
});
