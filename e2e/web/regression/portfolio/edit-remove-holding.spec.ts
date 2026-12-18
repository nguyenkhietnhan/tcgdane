import { expect, test } from "../../fixtures/holding";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { changeHoldings, holdCard, mainPortfolioId } from "../../helpers/holding-seed";
import { PortfolioPage } from "../../pages/portfolio.page";
import { TopBarPage } from "../../pages/top-bar.page";

/** A variant with a market price of $10.00. */
const priced = () => [{ finish: "Normal", checks: [{ date: daysAgo(1) }], price: { date: daysAgo(10), usd: 10 } }];

test.describe("Editing and removing a holding", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-32 TC-001: editing the quantity updates the holding and the total", async ({
    cards,
    form: _signedIn,
    holdings,
    main,
  }) => {
    const card = await cards(priced());
    await holdCard(main, card.cardId);
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.total).toHaveText("Total value: $10.00");
      await expect(holdings.items.getByRole("button", { name: "Edit" })).toBeVisible();
      await expect(holdings.items.getByRole("button", { name: "Remove" })).toBeVisible();
    });
    await test.step("2. Choose Edit", async () => {
      await holdings.edit();
      await expect(holdings.quantity).toHaveValue("1");
      await expect(holdings.condition).toHaveValue("NM");
      await expect(holdings.cost).toHaveValue("");
    });
    await test.step("3. Change the quantity and save", async () => {
      await holdings.quantity.fill("3");
      await holdings.save.click();
      await expect(holdings.items).toContainText("Quantity: 3");
      await expect(holdings.total).toHaveText("Total value: $30.00");
      await expect(holdings.save).toHaveCount(0);
    });
  });

  test("SCRUM-32 TC-004: removal asks one confirmation and then removes", async ({
    page,
    cards,
    form: _signedIn,
    holdings,
    main,
  }) => {
    const kept = await cards(priced());
    const removed = await cards(priced());
    await holdCard(main, kept.cardId);
    await holdCard(main, removed.cardId, { quantity: 2 });
    await holdings.open(main);
    await expect(holdings.total).toHaveText("Total value: $30.00");
    await test.step("1. Choose Remove on one holding", async () => {
      await holdings.remove(removed.name);
      await expect(holdings.confirmation).toContainText(`Remove “${removed.name}” from this portfolio?`);
      await expect(holdings.cancel).toBeVisible();
      await expect(holdings.items).toHaveCount(2);
    });
    await test.step("2. Confirm", async () => {
      await holdings.confirmRemove.click();
      await expect(holdings.items).toHaveCount(1);
      await expect(holdings.items).toContainText(kept.name);
      await expect(holdings.total).toHaveText("Total value: $10.00");
      await expect(holdings.confirmation).toHaveCount(0);
    });
    await test.step("3. Open the portfolio list", async () => {
      const portfolios = new PortfolioPage(page);
      await portfolios.goto();
      await expect(portfolios.item("Main")).toContainText("1 holding");
    });
  });

  test("SCRUM-32 TC-005: cancelling the removal keeps the holding", async ({
    page,
    cards,
    form: _signedIn,
    holdings,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    await holdCard(main, card.cardId);
    await holdings.open(main);
    await test.step("1. Choose Remove", async () => {
      await holdings.remove();
      await expect(holdings.confirmation).toBeVisible();
    });
    await test.step("2. Choose Cancel", async () => {
      await holdings.cancel.click();
      await expect(holdings.confirmation).toHaveCount(0);
      await expect(holdings.items).toContainText("Quantity: 1");
    });
    await page.reload();
    await expect(holdings.items).toHaveCount(1);
  });

  test("SCRUM-32 TC-006: another collector's portfolio cannot be opened or changed", async ({
    cards,
    form: _signedIn,
    holdings,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    const other = await createVerifiedAccount("holding-other");
    try {
      const theirs = await mainPortfolioId(other.id);
      await holdCard(theirs, card.cardId);
      await test.step("1. Open the other collector's portfolio address", async () => {
        await holdings.open(theirs);
        await expect(holdings.notFound).toBeVisible();
        await expect(holdings.items).toHaveCount(0);
        await expect(holdings.main.getByRole("button", { name: "Edit" })).toHaveCount(0);
        await expect(holdings.main.getByRole("button", { name: "Remove" })).toHaveCount(0);
      });
    } finally {
      await deleteAccount(other);
    }
  });

  test("SCRUM-32 TC-012: a stale edit is not saved", async ({ cards, form: _signedIn, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await holdCard(main, card.cardId);
    await holdings.open(main);
    await test.step("1. Choose Edit", async () => {
      await holdings.edit();
      await expect(holdings.quantity).toHaveValue("1");
    });
    await test.step("2. Change the holding elsewhere", async () => {
      await changeHoldings(main, { quantity: 4 });
    });
    await test.step("3. Enter a quantity and save", async () => {
      await holdings.quantity.fill("2");
      await holdings.save.click();
      await expect(holdings.alerts).toHaveText("This holding changed, so nothing was saved. Its current values are shown.");
      await expect(holdings.items).toContainText("Quantity: 4");
    });
  });

  test("SCRUM-32 TC-002: editing only the quantity keeps the saved cost", async ({
    page,
    cards,
    form: _signedIn,
    holdings,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    // A USD amount that no rate of today would give.
    await holdCard(main, card.cardId, { cost_usd: 9, cost_vnd: 250000, cost_currency: "VND" });
    await holdings.open(main);
    await test.step("1. Choose Edit", async () => {
      await holdings.edit();
      await expect(holdings.cost).toHaveValue("250000");
      await expect(holdings.costCurrency).toHaveValue("VND");
    });
    await test.step("2. Change the quantity and save", async () => {
      await holdings.quantity.fill("2");
      await holdings.save.click();
      await expect(holdings.items).toContainText("Quantity: 2");
    });
    await test.step("3. Switch the currency to USD", async () => {
      const topBar = new TopBarPage(page);
      // A new account shows USD: look at the saved VND amount first, then switch back.
      await topBar.chooseCurrency("VND");
      await expect(holdings.items).toContainText("Cost per unit: 250,000 ₫");
      await topBar.chooseCurrency("USD");
      await expect(holdings.items).toContainText("Cost per unit: $9.00");
    });
  });
});
