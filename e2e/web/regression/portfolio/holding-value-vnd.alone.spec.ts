// Alone: these store exchange rates, which other tests expect to be absent.
import type { Page } from "@playwright/test";
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { costOf, priced } from "../../helpers/holding-values";
import { withRates } from "../../helpers/rate-seed";
import { TopBarPage } from "../../pages/top-bar.page";

const today = (usdVnd: number) => [{ date: daysAgo(0), usdVnd }];

/** Picks the currency in the top bar. */
async function show(page: Page, currency: "USD" | "VND") {
  const topBar = new TopBarPage(page);
  await topBar.chooseCurrency(currency);
  await expect(topBar.currency).toHaveValue(currency);
}

test.describe("Portfolio value in VND", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");
  // Rates are stored by UTC day.
  test.use({ timezoneId: "UTC" });

  test("SCRUM-34 TC-011: values use today's rate and the saved cost", async ({
    page,
    cards,
    form,
    holdings,
    main,
  }) => {
    void form; // Signs the collector in.
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, { quantity: 2, ...costOf(10, 250_000) });
    await withRates(today(26_000), async () => {
      await test.step("1. Open the portfolio page in VND", async () => {
        await holdings.open(main);
        await show(page, "VND");
        await expect(holdings.items).toContainText("Value: 642,000 ₫");
        await expect(holdings.items).toContainText("Gain/loss: +142,000 ₫ (+28.34%)");
        await expect(holdings.total).toHaveText("Total value: 642,000 ₫");
        await expect(holdings.gain).toHaveText("Total gain/loss: +142,000 ₫ (+28.34%)");
      });
    });
  });

  test("SCRUM-34 TC-012: without a rate no value is shown", async ({ page, cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, costOf(10, 250_000));
    await test.step("1. Open the portfolio page in VND", async () => {
      await holdings.open(main);
      await show(page, "VND");
      await expect(holdings.total).toHaveText("The total in VND is unavailable right now.");
      await expect(holdings.items).toContainText("Cost per unit: 250,000 ₫");
      await expect(holdings.items).not.toContainText("Value:");
      await expect(holdings.items).not.toContainText("Gain/loss");
      await expect(holdings.gain).toHaveCount(0);
      await expect(holdings.main.getByText("Prices are US market values converted to Vietnamese dong.")).toHaveCount(0);
    });
  });

  test("SCRUM-34 TC-013: a dong loss that rounds to zero has no sign", async ({
    page,
    cards,
    form,
    holdings,
    main,
  }) => {
    void form;
    const card = await cards([priced(10)]);
    await holdCard(main, card.cardId, costOf(10.02, 260_400, "VND"));
    await withRates(today(26_000), async () => {
      await test.step("1. Open the portfolio page in VND", async () => {
        await holdings.open(main);
        await show(page, "VND");
        await expect(holdings.items).toContainText("Gain/loss: 0 ₫ (−0.15%)");
        await expect(holdings.gain).toHaveText("Total gain/loss: 0 ₫ (−0.15%)");
      });
    });
  });

  test("SCRUM-34 TC-014: a gain in USD can be a loss in VND", async ({ page, cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(10.5)]);
    await holdCard(main, card.cardId, costOf(10, 260_000));
    await withRates(today(24_000), async () => {
      await test.step("1. Open the portfolio page in USD", async () => {
        await holdings.open(main);
        await expect(holdings.items).toContainText("Gain/loss: +$0.50 (+5.00%)");
      });
      await test.step("2. Select VND", async () => {
        await show(page, "VND");
        await expect(holdings.items).toContainText("Gain/loss: −8,000 ₫ (−3.08%)");
      });
    });
  });
});
