import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { unpriced } from "../../helpers/dashboard-card";
import { holdCard } from "../../helpers/holding-seed";
import { DashboardPage } from "../../pages/dashboard.page";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-37 TC-011: without any price no line is drawn", async ({ page, cards, form, main }) => {
  void form; // Signs the collector in.
  const dashboard = new DashboardPage(page);
  const card = await cards([unpriced]);
  await holdCard(main, card.cardId);

  await test.step("1. Open the Portfolio page", async () => {
    await dashboard.open();
    await expect(dashboard.total).toHaveText("Total value: $0.00");
    await expect(dashboard.chartText).toHaveText("not enough history");
    await expect(dashboard.chartDrawing).toHaveCount(0);
  });
});
