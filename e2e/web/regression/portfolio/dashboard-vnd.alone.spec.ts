// Alone: this stores exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { historyVariant } from "../../helpers/dashboard-card";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { costOf } from "../../helpers/holding-values";
import { withRates } from "../../helpers/rate-seed";
import { DashboardPage } from "../../pages/dashboard.page";
import { TopBarPage } from "../../pages/top-bar.page";

test.describe("Dashboard in VND", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");
  // Rates are stored by UTC day.
  test.use({ timezoneId: "UTC" });

  test("SCRUM-37 TC-010: every amount follows the VND currency", async ({ page, cards, form, main }) => {
    void form; // Signs the collector in.
    const dashboard = new DashboardPage(page);
    const topBar = new TopBarPage(page);
    const card = await cards([historyVariant()]);
    await holdCard(main, card.cardId, { quantity: 2, ...costOf(8, 190_000) });

    await withRates([{ date: daysAgo(0), usdVnd: 25_000 }], async () => {
      await test.step("1. Choose VND", async () => {
        await dashboard.open();
        await topBar.chooseCurrency("VND");
        await expect(dashboard.total).toHaveText("Total value: 500,000 ₫");
      });
      await test.step("2. Read gain/loss", async () => {
        await expect(dashboard.gain).toContainText("+120,000 ₫");
      });
      await test.step("3. Read the 1M summary", async () => {
        await expect(dashboard.chartText).toContainText("500,000 ₫. Lowest 500,000 ₫, highest 500,000 ₫.");
      });
    });
  });
});
