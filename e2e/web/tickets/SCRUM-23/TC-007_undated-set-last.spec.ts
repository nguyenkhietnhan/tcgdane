import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-007: a set without a release date is listed last with no date", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  const name = `E2E Zzz ${tag} Undated`;
  // Precondition: a test set with no release date, and one with a date.
  const seed = await seedSets(tag, [
    { slug: "u", name, releaseDate: null },
    { slug: "d", name: `E2E ${tag} Dated`, releaseDate: "2099-01-15" },
  ]);
  try {
    await test.step("1. Open the Sets page, then go to the last page", async () => {
      await sets.openSets();
      // Other tests may add sets while this runs, so read the last page number and retry.
      await expect(async () => {
        await sets.openSets();
        // With one page only, the page controls are not shown at all.
        const text = (await sets.pageText.count()) > 0 ? ((await sets.pageText.textContent()) ?? "") : "";
        const last = text.match(/of (\d+)$/)?.[1] ?? "1";
        await sets.openSets(`?page=${last}`);
        await expect(sets.setLinks.last()).toContainText(name);
      }).toPass();
    });

    await test.step("2. Find the set without a date", async () => {
      const lastText = (await sets.setLinks.last().innerText()) ?? "";
      expect(lastText).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    });
  } finally {
    await removeSets(seed);
  }
});
