// Alone: these store exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { costOf, priced } from "../../helpers/holding-values";
import { changeRates, withRates } from "../../helpers/rate-seed";
import { TopBarPage } from "../../pages/top-bar.page";

const rate = [{ date: daysAgo(0), usdVnd: 25_000 }];

test.describe("Manual price", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");
  // Rates are stored by UTC day.
  test.use({ timezoneId: "UTC" });

  test("SCRUM-36 TC-001: a manual price replaces the market price and feeds the totals", async ({
    cards,
    form,
    holdings,
    main,
  }) => {
    void form; // Signs the collector in.
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, { quantity: 2, ...costOf(10) });
    await withRates(rate, async () => {
      await test.step("1. Open the portfolio page", async () => {
        await holdings.open(main);
        await expect(holdings.items).toContainText("Value: $24.68");
        await expect(holdings.total).toHaveText("Total value: $24.68");
        await expect(holdings.items).not.toContainText("Manual price");
      });
      await test.step("2. Edit the holding, enter a price and save", async () => {
        await holdings.setPrice("15");
        await expect(holdings.items).toContainText("Manual price: $15.00");
      });
      await test.step("3. Read the line and the totals", async () => {
        await expect(holdings.items).toContainText("Value: $30.00");
        await expect(holdings.items).toContainText("Gain/loss: +$10.00 (+50.00%)");
        await expect(holdings.total).toHaveText("Total value: $30.00");
        await expect(holdings.gain).toHaveText("Total gain/loss: +$10.00 (+50.00%)");
      });
    });
  });

  test("SCRUM-36 TC-002: a manual price affects only its own holding", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, { purchase_date: "2026-02-02" });
    await holdCard(main, card.cardId, { purchase_date: "2026-01-01" });
    await withRates(rate, async () => {
      await holdings.open(main);
      await test.step("1. Set a price on the first holding and save", async () => {
        await holdings.setPrice("15", "USD", "Bought: 2026-02-02");
        await expect(holdings.item("Bought: 2026-02-02")).toContainText("Manual price: $15.00");
        await expect(holdings.item("Bought: 2026-02-02")).toContainText("Value: $15.00");
      });
      await test.step("2. Read the second holding and the total", async () => {
        await expect(holdings.item("Bought: 2026-01-01")).toContainText("Value: $12.34");
        await expect(holdings.item("Bought: 2026-01-01")).not.toContainText("Manual price");
        await expect(holdings.total).toHaveText("Total value: $27.34");
      });
    });
  });

  test("SCRUM-36 TC-003: clearing the price returns to the market price", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, {
      quantity: 2,
      override_usd: 15,
      override_vnd: 375_000,
      override_currency: "USD",
    });
    await holdings.open(main);
    await test.step("1. Choose Edit on the holding", async () => {
      await holdings.edit();
      await expect(holdings.price).toHaveValue("15");
    });
    await test.step("2. Empty the price and save", async () => {
      await holdings.price.fill("");
      await holdings.save.click();
      await expect(holdings.items).not.toContainText("Manual price");
    });
    await test.step("3. Reload and read the line and total", async () => {
      await holdings.open(main);
      await expect(holdings.items).toContainText("Value: $24.68");
      await expect(holdings.total).toHaveText("Total value: $24.68");
      await expect(holdings.items).not.toContainText("Manual price");
    });
  });

  test("SCRUM-36 TC-004: a price entered in VND is used as entered", async ({
    page,
    cards,
    form,
    holdings,
    main,
  }) => {
    void form;
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, { quantity: 2 });
    const topBar = new TopBarPage(page);
    await withRates(rate, async () => {
      await holdings.open(main);
      await topBar.chooseCurrency("VND");
      await expect(topBar.currency).toHaveValue("VND");
      await test.step("1. Set a price and save", async () => {
        await holdings.setPrice("500000", "VND");
        await expect(holdings.items).toContainText("Manual price: 500,000 ₫");
        await expect(holdings.items).toContainText("Value: 1,000,000 ₫");
        await expect(holdings.total).toHaveText("Total value: 1,000,000 ₫");
        // A new rate must not move the entered dong.
        await changeRates(26_000);
        await holdings.open(main);
        await expect(holdings.items).toContainText("Manual price: 500,000 ₫");
        await expect(holdings.total).toHaveText("Total value: 1,000,000 ₫");
      });
      await test.step("2. Switch the currency to USD", async () => {
        await topBar.chooseCurrency("USD");
        await expect(holdings.items).toContainText("Manual price: $20.00");
        await expect(holdings.items).toContainText("Value: $40.00");
        await expect(holdings.total).toHaveText("Total value: $40.00");
      });
    });
  });
});
