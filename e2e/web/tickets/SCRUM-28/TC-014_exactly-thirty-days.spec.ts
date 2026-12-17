import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-014: history of exactly 30 days is enough for 1M", async ({ page }) => {
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(30), usd: 2 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await card.chartReady();
      await expect(card.range("1M")).toBeChecked();
      await expect(card.chartDrawing).toBeVisible();
    });
    await test.step("2. Pick 3M", async () => {
      await card.range("3M").check();
      await expect(card.chartText).toHaveText("not enough history");
    });
  });
});
