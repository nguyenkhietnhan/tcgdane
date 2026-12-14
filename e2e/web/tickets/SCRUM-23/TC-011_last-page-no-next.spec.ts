import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-011: the last page has no next-page control", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with 30 cards (2 pages).
  const seed = await seedSets(tag, [
    { slug: "s", name: `E2E ${tag} Last`, releaseDate: "2099-10-01", cards: numberedCards("Last card", 30) },
  ]);
  try {
    await test.step("1. Open the last page of the set", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.s, "?page=2");
      await expect(sets.pageText).toHaveText("Page 2 of 2");
    });

    await test.step("2. Look for a next-page control", async () => {
      await expect(sets.nextLink).toHaveCount(0);
    });
  } finally {
    await removeSets(seed);
  }
});
