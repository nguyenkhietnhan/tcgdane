import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { historyVariant, unpriced } from "../../helpers/dashboard-card";
import { holdCard } from "../../helpers/holding-seed";
import { DashboardPage } from "../../pages/dashboard.page";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-37 TC-012: an unpriced holding does not blank the chart", async ({ page, cards, form, main }) => {
  void form; // Signs the collector in.
  const dashboard = new DashboardPage(page);
  const priced = await cards([historyVariant()]);
  const other = await cards([unpriced]);
  await holdCard(main, priced.cardId);
  await holdCard(main, other.cardId);

  await test.step("1. Open the Portfolio page", async () => {
    await dashboard.open();
    await expect(dashboard.total).toHaveText("Total value: $10.00");
    await expect(dashboard.range("1M")).toBeChecked();
    await expect(dashboard.chartDrawing).toBeVisible();
    await expect(dashboard.chartText).toContainText("$10.00. Lowest $10.00, highest $10.00.");
  });
});
