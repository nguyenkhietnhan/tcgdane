import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-016: a set with no cards shows an empty state", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: a test set with no cards.
  const seed = await seedSets(tag, [{ slug: "e", name: `E2E ${tag} Empty`, releaseDate: "2099-01-20" }]);
  try {
    await test.step("1. Open the set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.e);
      await expect(page.getByRole("heading", { name: "No cards" })).toBeVisible();
      await expect(page.getByText("This set has no cards yet.")).toBeVisible();
      await expect(sets.cardLinks).toHaveCount(0);
    });
  } finally {
    await removeSets(seed);
  }
});
