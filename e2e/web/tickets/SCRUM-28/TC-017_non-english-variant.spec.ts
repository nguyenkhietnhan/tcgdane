import { expect, test } from "@playwright/test";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-28 TC-017: non-English variants are not offered in the chart", async ({ page }) => {
  const today = daysAgo(0);
  await withPriceCard(page, [
    { finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(40), usd: 1 } },
    { finish: "Normal", language: "ja" },
  ], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.variants).toHaveCount(2);
      await expect(card.price).toHaveText("$1.00");
      await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(today)}`);
      await expect(card.chartText).toContainText("Normal · en,");
    });
  });
});
