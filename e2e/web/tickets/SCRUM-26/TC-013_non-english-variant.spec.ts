import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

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
