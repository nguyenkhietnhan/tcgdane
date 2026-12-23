import { expect, test } from "@playwright/test";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-26 TC-012: a card with no variants shows Insufficient data", async ({ page }) => {
  await withPriceCard(page, [], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the Prices section", async () => {
      await expect(card.pricesSection.getByText("Insufficient data")).toBeVisible();
    });
  });
});
