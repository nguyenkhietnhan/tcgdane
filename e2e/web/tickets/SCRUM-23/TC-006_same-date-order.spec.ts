import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-006: sets with the same release date are ordered by name", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  // Precondition: two test sets share one release date.
  const seed = await seedSets(tag, [
    { slug: "b", name: `E2E ${tag} Beta`, releaseDate: "2099-12-31" },
    { slug: "a", name: `E2E ${tag} Alpha`, releaseDate: "2099-12-31" },
  ]);
  try {
    await test.step("1. Open the Sets page", async () => {
      await sets.openSets();
      await expect(page.getByRole("heading", { name: "Sets", level: 1 })).toBeVisible();
    });

    await test.step("2. Read the order of the two sets", async () => {
      const mine = (await sets.setNames()).filter((text) => text.includes(`E2E ${tag}`));
      expect(mine).toHaveLength(2);
      expect(mine[0]).toContain("Alpha");
      expect(mine[1]).toContain("Beta");
    });
  } finally {
    await removeSets(seed);
  }
});
