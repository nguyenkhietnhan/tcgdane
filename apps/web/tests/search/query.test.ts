import { describe, expect, it } from "vitest";
import { cleanQuery, isSearchable, MAX_QUERY_LENGTH } from "@/lib/search/query";

describe("cleanQuery", () => {
  it("trims and collapses spaces", () => {
    expect(cleanQuery("  pikachu   025 ")).toBe("pikachu 025");
  });

  it("gives an empty text for nothing or only spaces", () => {
    expect(cleanQuery(null)).toBe("");
    expect(cleanQuery(undefined)).toBe("");
    expect(cleanQuery("   ")).toBe("");
  });

  it("cuts very long input", () => {
    expect(cleanQuery("a".repeat(500))).toHaveLength(MAX_QUERY_LENGTH);
  });

  it("keeps special characters as they are", () => {
    expect(cleanQuery("100% _x\\")).toBe("100% _x\\");
  });
});

describe("isSearchable", () => {
  it("needs 2 characters", () => {
    expect(isSearchable("p")).toBe(false);
    expect(isSearchable("pi")).toBe(true);
  });
});
