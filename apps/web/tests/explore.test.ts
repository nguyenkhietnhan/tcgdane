import { describe, expect, it } from "vitest";
import { pageHref } from "@/lib/browse/pagination";
import { exploreHref, parseExplore } from "@/lib/explore/params";
import { exploreQuery } from "@/lib/explore/query";

describe("Explore address", () => {
  it("has defaults and ignores unknown values", () => {
    expect(parseExplore({ set: "x", owned: "maybe", sort: "random", view: "table", priced: "yes" })).toEqual({
      q: "",
      set: null,
      rarity: "",
      priced: false,
      owned: "",
      manual: false,
      sort: "newest",
      view: "grid",
      page: 1,
    });
    expect(parseExplore({ page: "0" }).page).toBeNull();
  });

  it("drops the NUL character, which the database rejects", () => {
    expect(parseExplore({ q: "a\u0000b", rarity: "\u0000" })).toMatchObject({ q: "ab", rarity: "" });
  });

  it("round-trips, leaving defaults out", () => {
    expect(exploreHref(parseExplore({ sort: "newest", view: "grid" }))).toBe("/explore");
    const raw = { q: "pika", set: "4", priced: "1", owned: "no", sort: "name", view: "list", page: "3" };
    const href = exploreHref(parseExplore(raw));
    expect(Object.fromEntries(new URL(href, "http://x").searchParams)).toEqual(raw);
  });

  it("adds a page to an address with filters", () => {
    expect(pageHref("/explore?q=a", 2)).toBe("/explore?q=a&page=2");
    expect(pageHref("/sets", 2)).toBe("/sets?page=2");
    expect(pageHref("/sets", 1)).toBe("/sets");
  });
});

describe("Explore query", () => {
  const query = (raw: Record<string, string>, owned = null as Parameters<typeof exploreQuery>[1]) =>
    exploreQuery(parseExplore(raw), owned);

  it("sends what is typed as values, with wildcards escaped", () => {
    const { text, values } = query({ q: "pika 5%", rarity: "Rare" });
    expect(values).toEqual(["pika", "5\\%", "Rare", 0]);
    expect(text).not.toContain("pika");
  });

  it("matches the stored name, without reworking each card's name (SCRUM-168)", () => {
    const { text } = query({ q: "pika chu" });
    expect(text).toContain("p.search_name like");
    expect(text).not.toContain("search_text(p.name)");
  });

  it("reads prices only for the price filter and sort", () => {
    expect(query({}).text).not.toContain("priced");
    expect(query({ priced: "1" }).text).toContain("priced.usd is not null");
    expect(query({ sort: "price-desc" }).text).toContain("priced.usd desc nulls last");
  });

  it("reads the kept prices, never the price history", () => {
    const { text } = query({ sort: "price-desc" });
    expect(text).toContain("public.latest_price");
    expect(text).not.toMatch(/price_point|price_check/);
  });

  it("filters by the collector's cards only when there is a collector", () => {
    const raw = { owned: "no", manual: "1" };
    expect(query(raw).values).toEqual([0]);
    const mine = query(raw, { ids: [1, 2], manualIds: [2] });
    expect(mine.text).toContain("not p.id = any($1::bigint[])");
    expect(mine.values).toEqual([[1, 2], [2], 0]);
  });

  it("pages by 24", () => {
    expect(query({ page: "3" }).values).toEqual([48]);
  });
});
