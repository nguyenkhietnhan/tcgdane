import { expect, test } from "@playwright/test";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-26 TC-013: a non-English variant without a price shows Insufficient data", async ({ page }) => {
  await withPriceCard(page, [{ finish: "Normal", language: "ja" }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the variant's line", async () => {
      await expect(card.priceLines).toHaveText(["Normal · ja: Insufficient data"]);
    });
  });
});
