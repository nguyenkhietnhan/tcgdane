import { describe, expect, it } from "vitest";
import { PAGE_SIZE, pageHref, pageOffset, parsePage, totalPages } from "@/lib/browse/pagination";

describe("parsePage", () => {
  it("treats a missing page as page 1", () => {
    expect(parsePage(undefined)).toBe(1);
  });

  it("accepts positive whole numbers", () => {
    expect(parsePage("1")).toBe(1);
    expect(parsePage("2")).toBe(2);
    expect(parsePage("10000")).toBe(10000);
  });

  it.each(["0", "-1", "1.5", "01", "abc", "", " 2", "2 ", "1e3", "10001"])(
    "rejects %j",
    (value) => {
      expect(parsePage(value)).toBeNull();
    },
  );

  it("rejects a repeated parameter", () => {
    expect(parsePage(["1", "2"])).toBeNull();
  });
});

describe("totalPages", () => {
  it("is at least 1", () => {
    expect(totalPages(0)).toBe(1);
  });

  it("rounds up", () => {
    expect(totalPages(PAGE_SIZE)).toBe(1);
    expect(totalPages(PAGE_SIZE + 1)).toBe(2);
    expect(totalPages(PAGE_SIZE * 3)).toBe(3);
  });
});

describe("pageOffset", () => {
  it("starts at 0 and steps by the page size", () => {
    expect(pageOffset(1)).toBe(0);
    expect(pageOffset(3)).toBe(PAGE_SIZE * 2);
  });
});

describe("pageHref", () => {
  it("leaves page 1 without a parameter", () => {
    expect(pageHref("/sets", 1)).toBe("/sets");
  });

  it("adds the page after page 1", () => {
    expect(pageHref("/sets/sv1", 2)).toBe("/sets/sv1?page=2");
  });
});
