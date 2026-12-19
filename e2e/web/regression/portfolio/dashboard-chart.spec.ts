import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { beforeEnd, END, historyVariant } from "../../helpers/dashboard-card";
import { shownDate } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { DashboardPage } from "../../pages/dashboard.page";

/** The summary of a range of `days` days. */
const summary = (days: number, first: string, last: string, low: string, high: string) =>
  `${shownDate(beforeEnd(days))} ${first} to ${shownDate(END)} ${last}. Lowest ${low}, highest ${high}.`;

test.describe("Dashboard chart", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-37 TC-003: the 1M chart is shown by default with every range", async ({ page, cards, form, main }) => {
    void form; // Signs the collector in.
    const dashboard = new DashboardPage(page);
    const card = await cards([historyVariant()]);
    await holdCard(main, card.cardId, { quantity: 2 });

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.chartDrawing).toBeVisible();
      await expect(dashboard.range("1M")).toBeChecked();
      for (const key of ["1D", "7D", "1M", "3M", "6M"]) await expect(dashboard.range(key)).toBeVisible();
    });
    await test.step("2. Read the chart summary", async () => {
      await expect(dashboard.chartText).toHaveText(summary(30, "$20.00", "$20.00", "$20.00", "$20.00"));
      await expect(dashboard.total).toHaveText("Total value: $20.00");
    });
  });

  test("SCRUM-37 TC-004: picking a range recomputes the chart", async ({ page, cards, form, main }) => {
    void form;
    const dashboard = new DashboardPage(page);
    const card = await cards([
      historyVariant([
        { date: beforeEnd(200), usd: 10 },
        { date: END, usd: 12 },
      ]),
    ]);
    await holdCard(main, card.cardId, { quantity: 2 });

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.range("1M")).toBeChecked();
      await expect(dashboard.chartDrawing).toBeVisible();
      await dashboard.chartReady();
    });
    // A marker on the window is lost if the page reloads.
    await page.evaluate(() => Object.assign(window, { sameDocument: true }));
    await test.step("2. Pick 7D", async () => {
      await dashboard.range("7D").check();
      await expect(dashboard.chartText).toHaveText(summary(7, "$20.00", "$24.00", "$20.00", "$24.00"));
      expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
    });
    await test.step("3. Pick 6M", async () => {
      await dashboard.range("6M").check();
      await expect(dashboard.chartText).toHaveText(summary(180, "$20.00", "$24.00", "$20.00", "$24.00"));
    });
  });

  test("SCRUM-37 TC-006: a range the history does not fill says so", async ({ page, cards, form, main }) => {
    void form;
    const dashboard = new DashboardPage(page);
    const card = await cards([historyVariant([{ date: beforeEnd(10), usd: 10 }])]);
    await holdCard(main, card.cardId);

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.chartText).toHaveText("not enough history");
      await expect(dashboard.chartDrawing).toHaveCount(0);
      await expect(dashboard.total).toHaveText("Total value: $10.00");
      await dashboard.chartReady();
    });
    await test.step("2. Pick 7D", async () => {
      await dashboard.range("7D").check();
      await expect(dashboard.chartDrawing).toBeVisible();
      await expect(dashboard.chartText).toHaveText(summary(7, "$10.00", "$10.00", "$10.00", "$10.00"));
    });
  });

  test("SCRUM-37 TC-008: a manual price counts on every day", async ({ page, cards, form, main }) => {
    void form;
    const dashboard = new DashboardPage(page);
    const card = await cards([historyVariant()]);
    await holdCard(main, card.cardId, { override_usd: 50, override_vnd: 1_250_000, override_currency: "USD" });

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.total).toHaveText("Total value: $50.00");
    });
    await test.step("2. Read the 1M summary", async () => {
      // With no market-priced holding the chart ends today, so only the amounts are fixed.
      await expect(dashboard.chartText).toContainText(/\$50\.00 to .+ \$50\.00\. Lowest \$50\.00, highest \$50\.00\./);
    });
  });
});
