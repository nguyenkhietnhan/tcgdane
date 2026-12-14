import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-014: selecting a card opens its card page address", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with a card. The card page is another ticket, so only the address is checked.
  const seed = await seedSets(tag, [
    { slug: "s", name: `E2E ${tag} Link`, releaseDate: "2099-11-01", cards: [{ name: "Linked card", number: "1" }] },
  ]);
  try {
    await test.step("1. Open the set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.s);
      await expect(sets.cardLinks).toHaveCount(1);
    });

    await test.step("2. Select a card", async () => {
      const href = await sets.cardLinks.first().getAttribute("href");
      expect(href).toMatch(/^\/cards\/\d+$/);
      await sets.cardLinks.first().click();
      await expect(page).toHaveURL(/\/cards\/\d+$/);
      expect(new URL(page.url()).pathname).toBe(href);
    });
  } finally {
    await removeSets(seed);
  }
});
