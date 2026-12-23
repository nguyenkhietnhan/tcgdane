import { expect, test } from "@playwright/test";
import { withPriceCard } from "../../helpers/price-card";

test("SCRUM-27 TC-012: with USD the card page shows no note", async ({ page }) => {
  await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
      await expect(card.pricesSection).not.toContainText("Prices are US market values converted to Vietnamese dong.");
    });
  });
});
