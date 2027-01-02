import { expect, test } from "@playwright/test";
import { daysAgo } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-28 TC-013: one day of history is not enough for any range", async ({ page }) => {
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(0), usd: 2 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page and pick each range", async () => {
      await open();
      await card.chartReady();
      for (const key of ["1W", "1M", "3M"]) {
        await card.pickRange(key);
        await expect(card.chartText).toHaveText("not enough history");
        await expect(card.chartLine).toHaveCount(0);
      }
      // All starts at the first price, so it draws that one day.
      await card.pickRange("All");
      await expect(card.chartDots).toHaveCount(1);
    });
  });
});
