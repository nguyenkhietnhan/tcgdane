import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("sets not found", () => {
  test("SCRUM-23 TC-012: an invalid or out-of-range page number shows not found", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a test set with 30 cards, so it has 2 pages.
    const seed = await seedSets(tag, [
      { slug: "x", name: `E2E ${tag} Two pages`, releaseDate: "2099-02-15", cards: numberedCards("Edge card", 30) },
    ]);
    try {
      await test.step("1. Open a set page beyond the last page", async () => {
        await sets.openSet(seed.gameSlug, seed.codes.x, "?page=99");
        await expect(sets.notFoundHeading).toBeVisible();
      });

      await test.step("2. Open a set page with a non-numeric page", async () => {
        await sets.openSet(seed.gameSlug, seed.codes.x, "?page=abc");
        await expect(sets.notFoundHeading).toBeVisible();
      });

      await test.step("3. Open the Sets page with page 0", async () => {
        await sets.openSets("?page=0");
        await expect(sets.notFoundHeading).toBeVisible();
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-23 TC-013: an unknown set code shows not found", async ({ page }) => {
    const sets = new SetsPage(page);
    // Precondition: no set has the code used below.
    await test.step("1. Open a set address with an unknown code", async () => {
      await sets.openSet("pokemon", `no-such-set-${uniqueTag()}`);
      await expect(sets.notFoundHeading).toBeVisible();
    });
  });
});
