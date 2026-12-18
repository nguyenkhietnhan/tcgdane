import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/portfolio/actions", () => ({}));

import { PortfolioManager } from "@/components/portfolio/PortfolioManager";

const main = { id: "1", name: "Main", holdings: 0, isDefault: true };
const binder = { id: "2", name: "Binder", holdings: 1, isDefault: false };
const items = (html: string) => html.split("<li").slice(1);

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
});
