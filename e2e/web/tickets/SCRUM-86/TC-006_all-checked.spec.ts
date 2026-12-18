import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withRunCard } from "../../helpers/price-run";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-86 TC-006: the line is unbroken when every day was checked", async ({ page }) => {
  await withRunCard(page, { recorded: ["2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-10"] }, async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.chart).toBeVisible();
      await card.chartReady();
    });
    await test.step("2. Choose the range", async () => {
      await card.range("7D").check();
    });
    await test.step("3. Look at the chart", async () => {
      await expect(card.chartLine).toHaveCount(1);
      await expect(card.chartLine).toHaveAttribute("points", new RegExp("^(\\S+ ){7}\\S+$"));
      await expect(card.chartDots).toHaveCount(0);
      await expect(card.chartText).toHaveText("Normal · en, Jan 3, 2026 $5.00 to Jan 10, 2026 $5.00. Lowest $5.00, highest $5.00.");
    });
  });
});
