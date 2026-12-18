import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withRunCard } from "../../helpers/price-run";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-86 TC-007: a single checked day between gaps shows as a dot", async ({ page }) => {
  await withRunCard(page, { recorded: ["2026-01-02", "2026-01-03", "2026-01-06", "2026-01-09", "2026-01-10"] }, async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.chart).toBeVisible();
      await card.chartReady();
    });
    await test.step("2. Choose the range", async () => {
      await card.range("7D").check();
    });
    await test.step("3. Look at the chart", async () => {
      await expect(card.chartDots.nth(1)).toBeVisible();
      // Jan 6, the fourth of the eight days.
      await expect(card.chartDots.nth(1)).toHaveAttribute("cx", "258.3");
    });
  });
});
