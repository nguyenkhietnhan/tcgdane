/** Cards and sets are shown 24 to a page (C-03). */
export const PAGE_SIZE = 24;

const MAX_PAGE = 10_000;

/**
 * Reads the `page` value of an address. Missing means page 1. Anything that is not a plain
 * positive whole number (0, -1, 1.5, 01, abc, a repeated parameter, above 10,000) gives null,
 * which the pages turn into "not found".
 */
export function parsePage(value: string | string[] | undefined): number | null {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) return null;
  const page = Number(value);
  return page <= MAX_PAGE ? page : null;
}

export function totalPages(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

export function pageOffset(page: number): number {
  return (page - 1) * PAGE_SIZE;
}

/** The address of a page. Page 1 has no parameter. */
export function pageHref(base: string, page: number): string {
  return page <= 1 ? base : `${base}${base.includes("?") ? "&" : "?"}page=${page}`;
}
