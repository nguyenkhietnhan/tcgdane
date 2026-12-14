import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Footer } from "../../src/components/shell/Footer";

describe("Footer", () => {
  it("shows the build version", () => {
    expect(renderToStaticMarkup(<Footer version="0.2.15" />)).toContain("0.2.15");
  });

  it("shows a placeholder for a local build", () => {
    expect(renderToStaticMarkup(<Footer version="" />)).toContain(">dev<");
  });
});
