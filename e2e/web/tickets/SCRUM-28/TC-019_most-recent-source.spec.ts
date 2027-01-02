import { expect, test } from "@playwright/test";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-28 TC-019: only the source checked most recently is used", async ({ page }) => {
  const today = daysAgo(0);
  const variant = {
    finish: "Normal",
    checks: [{ date: daysAgo(3) }, { date: today, source: "tcgdex" }],
    prices: [{ date: daysAgo(3), usd: 3 }, { date: daysAgo(10), usd: 9, source: "tcgdex" }],
  };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.price).toHaveText("$9.00");
      await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(today)}`);
    });
  });
});
