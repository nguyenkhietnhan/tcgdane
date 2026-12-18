import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withRunCard } from "../../helpers/price-run";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-86 TC-009: a saved price or the last checked date counts as checked", async ({ page }) => {
  await withRunCard(page, { recorded: ["2026-01-02"], prices: [{ date: "2026-01-01", usd: 5 }, { date: "2026-01-07", usd: 6 }] }, async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.chart).toBeVisible();
      await card.chartReady();
    });
    await test.step("2. Choose the range", async () => {
      await card.range("7D").check();
    });
    await test.step("3. Read the text summary", async () => {
      await expect(card.chartText).toHaveText("Normal · en, Jan 7, 2026 $6.00 to Jan 10, 2026 $6.00. Lowest $6.00, highest $6.00. 6 days in this range not checked.");
      // Jan 7 (saved price) and Jan 10 (last checked) are drawn although not recorded.
      await expect(card.chartDots).toHaveCount(2);
      await expect(card.chartDots.nth(0)).toHaveAttribute("cx", "341.7");
      await expect(card.chartDots.nth(1)).toHaveAttribute("cx", "592.0");
    });
  });
});
