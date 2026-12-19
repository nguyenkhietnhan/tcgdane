import { expect, test } from "../../fixtures/holding";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { historyVariant } from "../../helpers/dashboard-card";
import { holdCard } from "../../helpers/holding-seed";
import { costOf } from "../../helpers/holding-values";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { signInAs } from "../../helpers/sign-in";
import { DashboardPage } from "../../pages/dashboard.page";

test.describe("Dashboard totals", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-37 TC-001: the total covers every portfolio", async ({ page, account, cards, form, main }) => {
    void form; // Signs the collector in.
    const dashboard = new DashboardPage(page);
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    const ten = await cards([historyVariant()]);
    const five = await cards([historyVariant([{ date: "2026-01-01", usd: 5 }])]);
    await holdCard(main, ten.cardId, { quantity: 2 });
    await holdCard(binder, five.cardId);

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.region).toBeVisible();
      // The dashboard is above the portfolio list.
      await expect(page.getByRole("main").getByRole("heading").first()).toHaveText("Your collection");
    });
    await test.step("2. Read the total value", async () => {
      await expect(dashboard.total).toHaveText("Total value: $25.00");
    });
  });

  test("SCRUM-37 TC-002: gain/loss covers the holdings with a cost and a value", async ({ page, cards, form, main }) => {
    void form;
    const dashboard = new DashboardPage(page);
    const ten = await cards([historyVariant()]);
    const five = await cards([historyVariant([{ date: "2026-01-01", usd: 5 }])]);
    await holdCard(main, ten.cardId, { quantity: 2, ...costOf(8) });
    await holdCard(main, five.cardId);

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(dashboard.gain).toHaveText("Total gain/loss: +$4.00 (+25.00%)");
    });
    await test.step("2. Read the note next to it", async () => {
      await expect(
        dashboard.region.getByText("Gain/loss covers 1 of 2 holdings. The others have no cost or no price."),
      ).toBeVisible();
    });
  });

  test("SCRUM-37 TC-005: a collector with no holdings is prompted to add a first card", async ({ page, form }) => {
    void form;
    const dashboard = new DashboardPage(page);

    await test.step("1. Open the Portfolio page", async () => {
      await dashboard.open();
      await expect(
        dashboard.region.getByText("Search for a card with the box at the top of the page and add your first one."),
      ).toBeVisible();
      await expect(dashboard.total).toHaveCount(0);
      await expect(dashboard.chart).toHaveCount(0);
      await expect(page.getByRole("main").getByRole("link", { name: "Main", exact: true })).toBeVisible();
    });
    await test.step("2. Follow the Sets link in the prompt", async () => {
      await dashboard.setsLink.click();
      await expect(page).toHaveURL(/\/sets$/);
      await expect(page.getByRole("heading", { name: "Sets", level: 1 })).toBeVisible();
    });
  });

  test("SCRUM-37 TC-007: a guest and another collector see none of the values", async ({ page, cards, main, account }) => {
    void account;
    const dashboard = new DashboardPage(page);
    const card = await cards([historyVariant()]);
    await holdCard(main, card.cardId, { quantity: 2 });

    await test.step("1. Open the Portfolio page signed out", async () => {
      await dashboard.open();
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
      await expect(dashboard.region).toHaveCount(0);
    });
    await test.step("2. Sign in as collector B and open the Portfolio page", async () => {
      const other = await createVerifiedAccount("dashboard");
      try {
        await signInAs(page, other);
        await expect(dashboard.region.getByText("add your first one")).toBeVisible();
        await expect(dashboard.total).toHaveCount(0);
        await expect(page.getByRole("main")).not.toContainText("$20.00");
      } finally {
        await deleteAccount(other);
      }
    });
  });
});
