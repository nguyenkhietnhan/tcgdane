import { describe, expect, it } from "vitest";
import { firstParam, safeReturnPath, withReturnPath } from "@/lib/return-path";

describe("safeReturnPath", () => {
  it("accepts internal paths", () => {
    for (const path of ["/", "/portfolio", "/sets/abc?page=2", "/a#b"]) {
      expect(safeReturnPath(path)).toBe(path);
    }
  });

  it("rejects everything else", () => {
    const bad = [
      "//example.com",
      "https://example.com",
      "http:/example.com",
      "/\\example.com",
      "/\\\\example.com",
      "portfolio",
      "",
      "/a\nb",
      "/a\u0000b",
      `/${"a".repeat(200)}`,
      undefined,
      null,
      42,
    ];
    for (const value of bad) expect(safeReturnPath(value)).toBeNull();
  });

  it("accepts a path at the length limit", () => {
    const path = `/${"a".repeat(199)}`;
    expect(safeReturnPath(path)).toBe(path);
  });
});

describe("withReturnPath", () => {
  it("adds an encoded next parameter", () => {
    expect(withReturnPath("/sign-in", "/sets/abc?page=2")).toBe(
      "/sign-in?next=%2Fsets%2Fabc%3Fpage%3D2",
    );
  });

  it("leaves the link alone without a valid path", () => {
    expect(withReturnPath("/sign-in", null)).toBe("/sign-in");
    expect(withReturnPath("/sign-in", "//example.com")).toBe("/sign-in");
  });
});

describe("firstParam", () => {
  it("takes the first of a list", () => {
    expect(firstParam(["/a", "/b"])).toBe("/a");
    expect(firstParam("/a")).toBe("/a");
    expect(firstParam(undefined)).toBeUndefined();
  });
});
