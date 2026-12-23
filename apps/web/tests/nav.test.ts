import { describe, expect, it } from "vitest";
import { crumbsFor, isCurrentSection, SECTIONS } from "@/lib/nav";

describe("navigation sections", () => {
  it("lists Home, Explore, Sets and Portfolio in order", () => {
    expect(SECTIONS).toEqual([
      { label: "Home", href: "/" },
      { label: "Explore", href: "/explore" },
      { label: "Sets", href: "/sets" },
      { label: "Portfolio", href: "/portfolio" },
    ]);
  });
});

describe("isCurrentSection", () => {
  it("matches the section page", () => {
    expect(isCurrentSection("/sets", "/sets")).toBe(true);
  });

  it("matches a page inside the section", () => {
    expect(isCurrentSection("/sets", "/sets/base")).toBe(true);
  });

  it("does not match a path that only starts with the same letters", () => {
    expect(isCurrentSection("/sets", "/setsx")).toBe(false);
  });

  it("marks only Home on the home page", () => {
    expect(SECTIONS.filter((s) => isCurrentSection(s.href, "/")).map((s) => s.label)).toEqual(["Home"]);
  });
});

describe("crumbsFor", () => {
  const labels = (path: string) => crumbsFor(path).map((c) => c.label);

  it("starts at Home and ends at the page, which has no link", () => {
    expect(labels("/")).toEqual(["Home"]);
    expect(labels("/sets")).toEqual(["Home", "Sets"]);
    expect(crumbsFor("/sets").at(-1)?.href).toBeUndefined();
  });

  it("names a detail page by its kind, under its section", () => {
    expect(labels("/sets/pokemon/sv01")).toEqual(["Home", "Sets", "Set"]);
    expect(labels("/portfolio/0f6c")).toEqual(["Home", "Portfolio", "Portfolio"]);
    expect(labels("/cards/0f6c")).toEqual(["Home", "Card"]);
    expect(labels("/nothing")).toEqual(["Home", "Page"]);
  });
});
