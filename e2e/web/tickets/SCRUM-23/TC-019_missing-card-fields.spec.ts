import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-019: a card with no image, number or rarity does not break the page", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with a card that has no image, number or rarity.
  const seed = await seedSets(tag, [
    {
      slug: "m",
      name: `E2E ${tag} Missing`,
      releaseDate: "2099-01-25",
      cards: [{ name: "Bare card", number: null, rarity: null, imageUrl: null }],
    },
  ]);
  try {
    await test.step("1. Open the set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.m);
      await expect(page.getByRole("heading", { name: `E2E ${tag} Missing`, level: 1 })).toBeVisible();
      await expect(sets.cardLinks).toHaveCount(1);
      await expect(sets.cardLinks.first()).toContainText("Bare card");
      await expect(sets.cardLinks.first().getByRole("img")).toHaveCount(0);
      await expect(sets.main).not.toContainText("null");
      await expect(sets.main).not.toContainText("undefined");
    });
  } finally {
    await removeSets(seed);
  }
});
