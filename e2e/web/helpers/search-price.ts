/** Seeded cards for the price and change shown in search rows (SCRUM-29), removed afterwards. */
import { type Locator, type Page } from "@playwright/test";
import { SearchPage } from "../pages/search.page";
import { removeSets, seedSets, uniqueTag, type BrowseCard, type SeedVariant } from "./browse-seed";
import { daysAgo } from "./dates";

// Its own source, so the recorded tcgcsv runs of a real database do not make yesterday unchecked
// (SCRUM-150): with no run recorded, every day counts as checked.
const SOURCE = "e2e-rows";

const underSource = (variant: SeedVariant): SeedVariant => ({
  ...variant,
  checks: variant.checks?.map((check) => ({ source: SOURCE, ...check })),
  price: undefined,
  prices: [...(variant.price ? [variant.price] : []), ...(variant.prices ?? [])].map((p) => ({ source: SOURCE, ...p })),
});

/** A variant checked today that cost `before` until today and costs `now` from today. */
export function moved(finish: string, before: number, now: number): SeedVariant {
  return { finish, checks: [{ date: daysAgo(0) }], prices: [{ date: daysAgo(5), usd: before }, { date: daysAgo(0), usd: now }] };
}

/**
 * Seeds cards whose names are each label plus a unique tag. `check` gets the search box, a term
 * that finds only these cards, and the result row of one of them.
 */
export async function withSearchCards(
  page: Page,
  cards: Record<string, SeedVariant[]>,
  check: (search: SearchPage, term: string, row: (label: string) => Locator, ids: Record<string, number>) => Promise<void>,
) {
  const tag = uniqueTag();
  const nameOf = (label: string) => `${label} ${tag}`;
  const made: BrowseCard[] = Object.entries(cards).map(([label, variants], index) => ({
    name: nameOf(label),
    number: String(index + 1),
    rarity: "Common",
    variants: variants.map(underSource),
  }));
  const seed = await seedSets(tag, [{ slug: "s", name: `E2E Rows ${tag}`, releaseDate: "2000-01-01", cards: made }]);
  try {
    const search = new SearchPage(page);
    const ids = Object.fromEntries(Object.keys(cards).map((label) => [label, seed.ids[nameOf(label)]]));
    await check(search, tag, (label) => search.results.filter({ hasText: nameOf(label) }), ids);
  } finally {
    await removeSets(seed);
  }
}
