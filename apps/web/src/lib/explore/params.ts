/** The address of Explore (SCRUM-137): filters, sort, view and page. Unknown values fall back. */

import { pageHref, parsePage } from "@/lib/browse/pagination";

export const SORTS = [
  { value: "newest", label: "Newest set" },
  { value: "name", label: "Name" },
  { value: "number", label: "Number" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "price-asc", label: "Price, low to high" },
] as const;
export type Sort = (typeof SORTS)[number]["value"];

export type ExploreParams = {
  q: string;
  /** A set id, or null for every set. */
  set: number | null;
  rarity: string;
  priced: boolean;
  owned: "" | "yes" | "no";
  manual: boolean;
  sort: Sort;
  view: "grid" | "list";
  /** Null when the address has a page that is not a whole positive number. */
  page: number | null;
};

export type RawParams = Record<string, string | string[] | undefined>;

export function parseExplore(raw: RawParams): ExploreParams {
  const one = (name: string) => {
    const value = raw[name];
    // PostgreSQL rejects NUL in text.
    return typeof value === "string" ? value.replaceAll("\0", "") : "";
  };
  const set = /^[1-9][0-9]{0,11}$/.test(one("set")) ? Number(one("set")) : null;
  return {
    q: one("q").trim().slice(0, 100),
    set,
    rarity: one("rarity").slice(0, 100),
    priced: one("priced") === "1",
    owned: one("owned") === "yes" ? "yes" : one("owned") === "no" ? "no" : "",
    manual: one("manual") === "1",
    sort: SORTS.find((s) => s.value === one("sort"))?.value ?? "newest",
    view: one("view") === "list" ? "list" : "grid",
    page: parsePage(raw.page),
  };
}

/** The address showing these filters, with defaults left out. */
export function exploreHref(params: ExploreParams, page = params.page ?? 1): string {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.set !== null) query.set("set", String(params.set));
  if (params.rarity) query.set("rarity", params.rarity);
  if (params.priced) query.set("priced", "1");
  if (params.owned) query.set("owned", params.owned);
  if (params.manual) query.set("manual", "1");
  if (params.sort !== "newest") query.set("sort", params.sort);
  if (params.view !== "grid") query.set("view", params.view);
  const text = query.toString();
  return pageHref(text ? `/explore?${text}` : "/explore", page);
}
