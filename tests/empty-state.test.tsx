import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmptyState } from "@/components/states/EmptyState";

describe("EmptyState", () => {
  it("shows the title and the message", () => {
    const html = renderToStaticMarkup(
      <EmptyState title="Sets" message="Nothing here yet." />,
    );

    expect(html).toContain("<h1");
    expect(html).toContain("Sets");
    expect(html).toContain("Nothing here yet.");
  });

  it("shows no message when none is given", () => {
    const html = renderToStaticMarkup(<EmptyState title="Sets" />);

    expect(html).toContain("Sets");
    expect(html).not.toContain("<p");
  });
});
