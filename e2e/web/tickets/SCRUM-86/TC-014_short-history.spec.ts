import { expect, test } from "@playwright/test";
import { withRunCard } from "../../helpers/price-run";

test("SCRUM-86 TC-014: a short history still says not enough history", async ({ page }) => {
  await withRunCard(page, { recorded: ["2026-01-02", "2026-01-10"] }, async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.chart).toBeVisible();
      await card.chartReady();
    });
    await test.step("2. Choose the range", async () => {
      await card.range("1M").check();
    });
    await test.step("3. Look below the range choice", async () => {
      await expect(card.chartText).toHaveText("not enough history");
      await expect(card.chartDrawing).toHaveCount(0);
    });
  });
});
