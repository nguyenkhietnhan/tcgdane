import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";
import { withRates } from "../../helpers/rate-seed";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// These store exchange rates, which other tests expect to be absent, so they run alone.
test.describe("card page prices in VND", () => {
  test("SCRUM-28 TC-002: a VND visitor sees the price converted and the note", async ({ page }) => {
    const topBar = new TopBarPage(page);
    const today = daysAgo(0);
    const variant = { finish: "Normal", checks: [{ date: today }], price: { date: today, usd: 12.34 } };
    await withRates([{ date: today, usdVnd: 26000 }], () =>
      withPriceCard(page, [variant], async (card, open) => {
        await test.step("1. Choose VND", async () => {
          await open();
          await topBar.chooseCurrency("VND");
          await expect(topBar.currency).toHaveValue("VND");
        });
        await test.step("2. Open the card page", async () => {
          await open();
          await expect(card.priceLines).toHaveText([`Normal · en: 321,000 ₫ · Last updated ${shownDate(today)}`]);
          await expect(card.pricesSection).not.toContainText("$");
        });
        await test.step("3. Read the Prices section", async () => {
          await expect(card.pricesSection).toContainText("Prices are US market values converted to Vietnamese dong.");
        });
      }),
    );
  });

  test("SCRUM-28 TC-008: a VND chart uses the same rate as the price", async ({ page }) => {
    const topBar = new TopBarPage(page);
    const today = daysAgo(0);
    const variant = { finish: "Normal", checks: [{ date: today }], prices: [{ date: daysAgo(40), usd: 10 }, { date: daysAgo(10), usd: 12.34 }] };
    await withRates([{ date: today, usdVnd: 26000 }, { date: daysAgo(30), usdVnd: 20000 }], () =>
      withPriceCard(page, [variant], async (card, open) => {
        await test.step("1. Choose VND and open the card page", async () => {
          await open();
          await topBar.chooseCurrency("VND");
          await open();
          await expect(card.chartText).toHaveText(
            `Normal · en, ${shownDate(daysAgo(30))} 260,000 ₫ to ${shownDate(today)} 321,000 ₫. Lowest 260,000 ₫, highest 321,000 ₫.`,
          );
        });
      }),
    );
  });
});
