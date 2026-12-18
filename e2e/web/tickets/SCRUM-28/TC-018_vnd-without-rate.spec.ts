import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// Needs a database with no stored rates, as CI builds it (locally: `npx supabase db reset`).
test("SCRUM-28 TC-018: VND without a stored rate shows no amounts", async ({ page }) => {
  const topBar = new TopBarPage(page);
  const today = daysAgo(0);
  const variant = { finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(40), usd: 12.34 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Choose VND and open the card page", async () => {
      await open();
      await topBar.chooseCurrency("VND");
      await open();
      await expect(card.pricesSection).toContainText("Prices in VND are unavailable right now.");
      await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(today)}`]);
      for (const text of ["$", "₫"]) await expect(card.pricesSection).not.toContainText(text);
      await expect(card.chart).toHaveCount(0);
    });
  });
});
