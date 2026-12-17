/** One seeded card with the given variants, opened on its page and removed afterwards (SCRUM-26). */
import type { Page } from "@playwright/test";
import { CardPage } from "../pages/card.page";
import { removeSets, seedSets, uniqueTag, type SeedVariant } from "./browse-seed";

export async function withPriceCard(page: Page, variants: SeedVariant[], check: (card: CardPage) => Promise<void>) {
  const tag = uniqueTag();
  const name = `E2E Price ${tag}`;
  const seed = await seedSets(tag, [
    { slug: "f", name: `E2E ${tag} Fresh`, releaseDate: "2000-01-01", cards: [{ name, number: "1", variants }] },
  ]);
  try {
    const card = new CardPage(page);
    await card.open(seed.ids[name]);
    await card.name.filter({ hasText: name }).waitFor();
    await check(card);
  } finally {
    await removeSets(seed);
  }
}
