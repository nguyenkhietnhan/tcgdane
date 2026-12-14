import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-51 TC-003: two different sets have different titles", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: two test sets with different names.
  const seed = await seedSets(tag, [
    { slug: "a", name: `Alpha ${tag}`, releaseDate: "2099-05-02", cards: [{ name: "Alpha card", number: "1" }] },
    { slug: "b", name: `Beta ${tag}`, releaseDate: "2099-05-03", cards: [{ name: "Beta card", number: "1" }] },
  ]);
  try {
    await test.step("1. Open the first set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.a);
      await expect(page).toHaveTitle(`Alpha ${tag} | TCG Dane`);
    });

    await test.step("2. Open the second set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.b);
      await expect(page).toHaveTitle(`Beta ${tag} | TCG Dane`);
    });
  } finally {
    await removeSets(seed);
  }
});
