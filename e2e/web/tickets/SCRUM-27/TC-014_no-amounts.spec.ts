import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// SCRUM-28 added amounts, so this now holds only for a variant with no saved price.
test("SCRUM-27 TC-014: no price amount is shown in either currency", async ({ page }) => {
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }] };
  await withPriceCard(page, [variant], async (card, open) => {
    const expectNoAmounts = async () => {
      await expect(card.priceLines).toContainText(["Last updated"]);
      for (const text of ["$", "₫"]) await expect(card.pricesSection).not.toContainText(text);
    };
    await test.step("1. Open the card page", async () => {
      await open();
      await expectNoAmounts();
      await new TopBarPage(page).chooseCurrency("VND");
      await open();
      await expect(card.pricesSection).toContainText("Prices are US market values converted to Vietnamese dong.");
      await expectNoAmounts();
    });
  });
});
