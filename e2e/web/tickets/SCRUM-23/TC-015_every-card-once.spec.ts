import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-015: paging a set shows every card exactly once", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with 30 cards that have distinct names.
  const seed = await seedSets(tag, [
    { slug: "s", name: `E2E ${tag} Once`, releaseDate: "2099-03-15", cards: numberedCards("Once card", 30) },
  ]);
  try {
    let first: string[] = [];
    let second: string[] = [];

    await test.step("1. Collect the card names on page 1", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.s);
      await expect(sets.cardLinks).toHaveCount(24);
      first = (await sets.cardTexts()).map((text) => text.split("\n")[0]);
      expect(new Set(first).size).toBe(24);
    });

    await test.step("2. Collect the card names on page 2", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.s, "?page=2");
      await expect(sets.cardLinks).toHaveCount(6);
      second = (await sets.cardTexts()).map((text) => text.split("\n")[0]);
      expect(new Set(second).size).toBe(6);
    });

    // Overall: all 30 cards appear, none twice.
    expect(new Set([...first, ...second]).size).toBe(30);
  } finally {
    await removeSets(seed);
  }
});
