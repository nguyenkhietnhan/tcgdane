import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-27 TC-012: with USD the card page shows no note", async ({ page }) => {
  await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
      await expect(card.pricesSection).not.toContainText("Prices are US market values converted to Vietnamese dong.");
    });
  });
});
