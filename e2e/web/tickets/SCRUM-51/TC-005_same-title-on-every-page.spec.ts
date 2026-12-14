import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-51 TC-005: the title is the same on every page of a set", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with 30 cards, so it has 2 pages.
  const seed = await seedSets(tag, [
    { slug: "p", name: `Paged ${tag}`, releaseDate: "2099-05-04", cards: numberedCards("Paged card", 30) },
  ]);
  try {
    await test.step("1. Open the first page of the set", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.p);
      await expect(sets.pageText).toHaveText("Page 1 of 2");
      await expect(page).toHaveTitle(`Paged ${tag} | TCG Dane`);
    });

    await test.step("2. Open the second page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.p, "?page=2");
      await expect(sets.pageText).toHaveText("Page 2 of 2");
      await expect(page).toHaveTitle(`Paged ${tag} | TCG Dane`);
    });
  } finally {
    await removeSets(seed);
  }
});
