import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Pagination } from "@/components/browse/Pagination";

describe("Pagination", () => {
  it("shows nothing for a single page", () => {
    expect(renderToStaticMarkup(<Pagination basePath="/sets" page={1} pages={1} />)).toBe("");
  });

  it("has no previous link on page 1", () => {
    const html = renderToStaticMarkup(<Pagination basePath="/sets" page={1} pages={3} />);
    expect(html).not.toContain("Previous");
    expect(html).toContain("Next");
    expect(html).toContain('href="/sets?page=2"');
    expect(html).toContain("Page 1 of 3");
  });

  it("has no next link on the last page", () => {
    const html = renderToStaticMarkup(<Pagination basePath="/sets/sv1" page={3} pages={3} />);
    expect(html).not.toContain("Next");
    expect(html).toContain("Previous");
    expect(html).toContain('href="/sets/sv1?page=2"');
  });

  it("links page 2 back to the address without a parameter", () => {
    const html = renderToStaticMarkup(<Pagination basePath="/sets" page={2} pages={3} />);
    expect(html).toContain('href="/sets"');
    expect(html).toContain('href="/sets?page=3"');
  });
});
