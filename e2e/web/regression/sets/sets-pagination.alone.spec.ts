import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

// Runs on its own, after every other test (the "alone" project in playwright.config.ts): a set added
// by another test between the two reads would push a set from page 1 to page 2.

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("sets list", () => {
  test("SCRUM-23 TC-004: the Sets page shows 24 sets per page with page controls", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: more than 24 sets exist (26 test sets, dated 2000 so they sit after newer ones).
    const seed = await seedSets(
      tag,
      Array.from({ length: 26 }, (_, index) => ({
        slug: String(index + 1).padStart(2, "0"),
        name: `E2E Many ${tag} ${String(index + 1).padStart(2, "0")}`,
        releaseDate: "2000-01-01",
      })),
    );
    try {
      let firstPage: string[] = [];
      await test.step("1. Open the Sets page", async () => {
        await sets.openSets();
        await expect(sets.setLinks).toHaveCount(24);
        firstPage = await sets.setNames();
      });

      await test.step("2. Select the next-page control", async () => {
        await sets.nextLink.click();
        await expect(page).toHaveURL(/\/sets\?page=2$/);
        await expect(sets.pageText).toContainText("Page 2 of");
        await expect(sets.previousLink).toBeVisible();
        const secondPage = await sets.setNames();
        expect(secondPage.length).toBeGreaterThan(0);
        for (const text of secondPage) expect(firstPage).not.toContain(text);
      });
    } finally {
      await removeSets(seed);
    }
  });
});
