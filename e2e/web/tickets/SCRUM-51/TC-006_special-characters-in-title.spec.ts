import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-51 TC-006: a set name with special characters is shown as written", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set whose name has an ampersand.
  const seed = await seedSets(tag, [
    { slug: "m", name: `Scarlet & Violet ${tag}`, releaseDate: "2099-05-05", cards: [{ name: "Amp card", number: "1" }] },
  ]);
  try {
    await test.step("1. Open the set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.m);
      await expect(page.getByRole("heading", { name: `Scarlet & Violet ${tag}`, level: 1 })).toBeVisible();
    });

    await test.step("2. Read the page title", async () => {
      await expect(page).toHaveTitle(`Scarlet & Violet ${tag} | TCG Dane`);
    });
  } finally {
    await removeSets(seed);
  }
});
