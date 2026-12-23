import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test("SCRUM-52 TC-011: bad and past-the-end page numbers behave as before", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a set with 30 cards, so it has 2 pages.
  const seed = await seedSets(tag, [
    { slug: "p", name: `E2E ${tag} Two Pages`, releaseDate: "2099-09-05", cards: numberedCards("Bad page card", 30) },
  ]);
  try {
    await test.step("1. Open the set with a bad page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.p, "?page=abc");
      await expect(sets.notFoundHeading).toBeVisible();
    });

    await test.step("2. Open the set with a page past the end", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.p, "?page=3");
      await expect(sets.notFoundHeading).toBeVisible();
    });

    await test.step("3. Open the set with page 0", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.p, "?page=0");
      await expect(sets.notFoundHeading).toBeVisible();
    });
  } finally {
    await removeSets(seed);
  }
});
