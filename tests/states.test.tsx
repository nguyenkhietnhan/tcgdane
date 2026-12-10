import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ErrorState } from "@/components/states/ErrorState";
import { Loading } from "@/components/states/Loading";

describe("Loading", () => {
  it("announces a default label", () => {
    const html = renderToStaticMarkup(<Loading />);

    expect(html).toContain('role="status"');
    expect(html).toContain("Loading…");
  });

  it("shows a given label", () => {
    expect(renderToStaticMarkup(<Loading label="Fetching sets" />)).toContain(
      "Fetching sets",
    );
  });
});

describe("ErrorState", () => {
  it("announces a default title, with no retry button", () => {
    const html = renderToStaticMarkup(<ErrorState />);

    expect(html).toContain('role="alert"');
    expect(html).toContain("Something went wrong");
    expect(html).not.toContain("<button");
  });

  it("shows a given title and message", () => {
    const html = renderToStaticMarkup(
      <ErrorState title="No prices" message="Try again later." />,
    );

    expect(html).toContain("No prices");
    expect(html).toContain("Try again later.");
  });

  it("offers a retry when it can retry", () => {
    const html = renderToStaticMarkup(<ErrorState onRetry={() => {}} />);

    expect(html).toMatch(/<button[^>]*>Try again<\/button>/);
  });
});
