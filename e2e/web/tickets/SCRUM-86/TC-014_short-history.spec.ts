import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withRunCard } from "../../helpers/price-run";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-86 TC-014: a short history still says not enough history", async ({ page }) => {
  await withRunCard(page, { recorded: ["2026-01-02", "2026-01-10"] }, async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await card.chartReady();
    });
    await test.step("2. Choose the range", async () => {
      await card.range("1M").check();
    });
    await test.step("3. Look below the range choice", async () => {
        await expect(card.chartText).toHaveText("not enough history");
        await expect(card.chartLine).toHaveCount(0);
        await expect(card.chartDots).toHaveCount(0);
    });
  });
});
