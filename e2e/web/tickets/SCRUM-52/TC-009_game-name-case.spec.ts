import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-52 TC-009: a game name in another letter case shows not found", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: the game "pokemon" exists and has a set.
  const seed = await seedSets(tag, [{ slug: "p", name: `E2E ${tag} Case Set`, releaseDate: "2000-01-01" }], {
    existingGameSlug: "pokemon",
  });
  try {
    await test.step("1. Open the address with the game name in capitals", async () => {
      await sets.openSet("Pokemon", seed.codes.p);
      await expect(sets.notFoundHeading).toBeVisible();
    });

    await test.step("2. Open the address with the stored name", async () => {
      await sets.openSet("pokemon", seed.codes.p);
      await expect(sets.setHeading(`E2E ${tag} Case Set`)).toBeVisible();
    });
  } finally {
    await removeSets(seed);
  }
});
