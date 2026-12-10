import { describe, expect, it } from "vitest";
import { isCurrentSection, SECTIONS } from "@/lib/nav";

describe("navigation sections", () => {
  it("lists Explore, Sets and Portfolio in order", () => {
    expect(SECTIONS).toEqual([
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

  it("marks no section on the home page", () => {
    expect(SECTIONS.some((s) => isCurrentSection(s.href, "/"))).toBe(false);
  });
});
