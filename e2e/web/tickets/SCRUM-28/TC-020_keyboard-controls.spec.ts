import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-020: range and variant controls work by keyboard", async ({ page }) => {
  await withPriceCard(page, [
    { finish: "Holofoil", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 5 } },
    { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 1 } },
  ], async (card, open) => {
    await test.step("1. Move to the range control with the keyboard and change it", async () => {
      await open();
      await card.chartReady();
      await card.variantSelect.focus();
      // Tab from the variant choice lands on the selected range.
      await page.keyboard.press("Tab");
      await expect(card.range("1M")).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await expect(card.range("7D")).toBeChecked();
      await expect(card.chartText).toContainText(`${shownDate(daysAgo(7))} $5.00 to`);
    });
    await test.step("2. Change the variant with the keyboard", async () => {
      await page.keyboard.press("Shift+Tab");
      await expect(card.variantSelect).toBeFocused();
      // Typing a choice's first letter picks it.
      await page.keyboard.press("n");
      await expect(card.chartText).toContainText("Normal · en,");
    });
  });
});
