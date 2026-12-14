import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-52 TC-008: the old address keeps the page number", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a Pokémon set with 30 cards, so it has 2 pages.
  const seed = await seedSets(
    tag,
    [{ slug: "p", name: `E2E ${tag} Old Paged`, releaseDate: "2000-01-01", cards: numberedCards("Old paged card", 30) }],
    { existingGameSlug: "pokemon" },
  );
  try {
    await test.step("1. Open the old address with a page", async () => {
      await page.goto(`/sets/${seed.codes.p}?page=2`);
      await expect(page).toHaveURL(new RegExp(`/sets/pokemon/${seed.codes.p}\\?page=2$`));
      await expect(sets.pageText).toHaveText("Page 2 of 2");
    });
  } finally {
    await removeSets(seed);
  }
});
