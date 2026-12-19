import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { historyVariant } from "../../helpers/dashboard-card";
import { holdCard } from "../../helpers/holding-seed";
import { costOf } from "../../helpers/holding-values";
import { DashboardPage } from "../../pages/dashboard.page";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-37 TC-013: without an exchange rate no amount is shown", async ({ page, cards, form, main }) => {
  void form; // Signs the collector in.
  const dashboard = new DashboardPage(page);
  const card = await cards([historyVariant()]);
  // With a cost, so that there would be a gain/loss if there were a rate.
  await holdCard(main, card.cardId, costOf(8));

  await test.step("1. Choose VND and open the Portfolio page", async () => {
    await dashboard.open();
    await new TopBarPage(page).chooseCurrency("VND");
    await expect(dashboard.region.getByText("Values in VND are unavailable right now.")).toBeVisible();
    await expect(dashboard.total).toHaveCount(0);
    await expect(dashboard.gain).toHaveCount(0);
    await expect(dashboard.chart).toHaveCount(0);
  });
});
