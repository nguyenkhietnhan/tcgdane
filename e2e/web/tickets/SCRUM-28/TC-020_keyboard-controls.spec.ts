import { expect, test } from "@playwright/test";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-28 TC-020: range and variant controls work by keyboard", async ({ page }) => {
  await withPriceCard(page, [
    { finish: "Holofoil", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 5 } },
    { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 1 } },
  ], async (card, open) => {
    await test.step("1. Change the range with the keyboard", async () => {
      await open();
      await card.chartReady();
      await card.range("1M").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(card.range("1W")).toBeChecked();
      await expect(card.chartText).toContainText(`${shownDate(daysAgo(7))} $5.00 to`);
    });
    await test.step("2. Change the printing with the keyboard", async () => {
      await card.printing("Holofoil").focus();
      await page.keyboard.press("ArrowRight");
      await expect(card.printing("Normal")).toBeChecked();
      await expect(card.chartText).toContainText("Normal · en,");
    });
  });
});
