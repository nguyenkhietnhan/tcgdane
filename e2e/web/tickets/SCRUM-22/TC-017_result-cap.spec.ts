import { expect, test } from "@playwright/test";
import { removeSeed, seedCards, seedConfigured, type SeededSet } from "../../helpers/catalog-seed";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-017: at most 20 results are shown", async ({ page }) => {
  test.skip(!seedConfigured, "needs the local Supabase service role key (E2E_SUPABASE_SERVICE_ROLE_KEY)");
  const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.replace(/[^a-z]/g, "q");
  const search = new SearchPage(page);
  let seeded: SeededSet | undefined;

  try {
    // 25 cards whose name contains the same unique word.
    seeded = await seedCards(
      tag,
      Array.from({ length: 25 }, (_, i) => ({ name: `Capcard${tag} ${i + 1}`, number: String(i + 1).padStart(3, "0") })),
    );
    await search.open("/");

    await test.step("1. Type a term with more than 20 matches", async () => {
      await search.type(`capcard${tag}`);
      await expect(search.results.first()).toBeVisible();
    });

    await test.step("2. Count the rows and look for paging", async () => {
      await expect(search.results).toHaveCount(20);
      await expect(search.panel.getByRole("button", { name: /next|more/i })).toHaveCount(0);
      await expect(search.panel.getByRole("link", { name: /next|more/i })).toHaveCount(0);
    });
  } finally {
    if (seeded) await removeSeed(seeded);
  }
});
