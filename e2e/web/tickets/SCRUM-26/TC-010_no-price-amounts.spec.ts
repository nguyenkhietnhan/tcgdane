import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// SCRUM-28 added amounts and the chart, so this now holds only for a variant with no saved price.
test("SCRUM-26 TC-010: the Prices section shows no amounts or charts", async ({ page }) => {
  await withPriceCard(page, [{ finish: "Normal", checks: [{ date: daysAgo(0) }] }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the Prices section", async () => {
      await expect(card.priceLines).toContainText(["Last updated"]);
      for (const text of ["$", "USD", "VND"]) await expect(card.pricesSection).not.toContainText(text);
      await expect(card.pricesSection.locator("svg, canvas, img")).toHaveCount(0);
    });
  });
});
