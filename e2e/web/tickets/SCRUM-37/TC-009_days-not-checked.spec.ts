import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { beforeEnd, historyVariant } from "../../helpers/dashboard-card";
import { holdCard } from "../../helpers/holding-seed";
import { withRecordedRuns } from "../../helpers/price-run";
import { DashboardPage } from "../../pages/dashboard.page";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-37 TC-009: a day nobody checked breaks the line", async ({ page, cards, form, main }) => {
  void form; // Signs the collector in.
  const dashboard = new DashboardPage(page);
  // Runs recorded for every day of the 1M range but one, 5 days before the end.
  const recorded = Array.from({ length: 31 }, (_, i) => 30 - i)
    .filter((days) => days !== 5)
    .map(beforeEnd);
  await withRecordedRuns(recorded, async (source) => {
    const card = await cards([historyVariant([{ date: beforeEnd(60), usd: 10 }], source)]);
    await holdCard(main, card.cardId);

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.chartText).toContainText("1 day in this range not checked.");
    });
    await test.step("2. Look at the chart", async () => {
      await expect(dashboard.chartLines).toHaveCount(2);
    });
  });
});
