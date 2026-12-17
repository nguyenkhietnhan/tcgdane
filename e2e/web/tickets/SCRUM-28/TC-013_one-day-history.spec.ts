import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-013: one day of history is not enough for any range", async ({ page }) => {
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(0), usd: 2 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page and pick each range", async () => {
      await open();
      await card.chartReady();
      for (const key of ["1D", "7D", "1M", "3M", "6M"]) {
        await card.range(key).check();
        await expect(card.chartText).toHaveText("not enough history");
        await expect(card.chartLine).toHaveCount(0);
      }
    });
  });
});
