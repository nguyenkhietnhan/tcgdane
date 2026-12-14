import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("set page title", () => {
  test("SCRUM-51 TC-001: the set page title shows the set name", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a test set with at least one card.
    const seed = await seedSets(tag, [
      { slug: "s", name: `Scarlet ${tag}`, releaseDate: "2099-05-01", cards: [{ name: "Title card", number: "1" }] },
    ]);
    try {
      await test.step("1. Open the set page of the set", async () => {
        await sets.openSet(seed.gameSlug, seed.codes.s);
        await expect(page.getByRole("heading", { name: `Scarlet ${tag}`, level: 1 })).toBeVisible();
      });

      await test.step("2. Read the page title", async () => {
        await expect(page).toHaveTitle(`Scarlet ${tag} | TCG Dane`);
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-51 TC-002: an unknown set code shows not found and the plain title", async ({ page }) => {
    const sets = new SetsPage(page);
    // Precondition: no set has the code used below.
    await test.step("1. Open the set page with an unknown code", async () => {
      await sets.openSet("pokemon", `no-such-set-${uniqueTag()}`);
      await expect(sets.notFoundHeading).toBeVisible();
    });

    await test.step("2. Read the page title", async () => {
      await expect(page).toHaveTitle("Set | TCG Dane");
    });
  });
});
