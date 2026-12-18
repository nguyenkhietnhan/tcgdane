// Alone: these store exchange rates, which other tests expect to be absent.
import type { Page } from "@playwright/test";
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { withRates } from "../../helpers/rate-seed";
import { HoldingsPage } from "../../pages/holdings.page";
import { TopBarPage } from "../../pages/top-bar.page";

/** Today's rate, and a different older one, so that the wrong day's rate shows. */
const rate = () => [
  { date: daysAgo(0), usdVnd: 26_000 },
  { date: daysAgo(30), usdVnd: 25_000 },
];

/** Picks the currency in the top bar. */
async function show(page: Page, currency: "USD" | "VND") {
  const topBar = new TopBarPage(page);
  await topBar.chooseCurrency(currency);
  await expect(topBar.currency).toHaveValue(currency);
}

test.describe("Holding costs", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");
  // Rates are stored by UTC day, so the browser's purchase date must be the UTC day too.
  test.use({ timezoneId: "UTC" });

  test("SCRUM-31 TC-003: matching additions merge into one holding", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await withRates(rate(), async () => {
      await form.open(card.cardId);
      await test.step("1. Add the card", async () => {
        await form.add({ quantity: "2", cost: "10" });
        await expect(form.status).toContainText("Added 2 to Main.");
      });
      await test.step("2. Add it again with the same values", async () => {
        await form.add({ quantity: "3" });
        await expect(form.status).toContainText("Added 3 to an existing holding in Main.");
      });
      await test.step("3. Open the portfolio", async () => {
        await holdings.open(main);
        await expect(holdings.items).toHaveCount(1);
        await expect(holdings.items).toContainText("Quantity: 5");
      });
    });
  });

  test("SCRUM-31 TC-004: a difference in any matching value makes a separate holding", async ({
    cards,
    form,
    holdings,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }, { finish: "Reverse" }]);
    await withRates(rate(), async () => {
      await form.open(card.cardId);
      await test.step("1. Add the card", async () => {
        await form.add({ cost: "10" });
        await expect(form.status).toContainText("Added 1 to Main.");
      });
      await test.step("2. Add it five more times, each changing one value", async () => {
        const changes: (() => Promise<unknown>)[] = [
          () => form.variant.selectOption({ label: "Reverse · en" }),
          async () => {
            await form.variant.selectOption({ label: "Normal · en" });
            await form.condition.selectOption("LP");
          },
          async () => {
            await form.condition.selectOption("NM");
            await form.date.fill(daysAgo(1));
          },
          async () => {
            await form.date.fill(daysAgo(0));
            await form.cost.fill("11");
          },
          async () => {
            await form.cost.fill("10");
            await form.currency.selectOption("VND");
          },
        ];
        for (const change of changes) {
          await change();
          await form.submit.click();
          await expect(form.submit).toBeEnabled();
          await expect(form.status).toHaveText("Added 1 to Main. View portfolio");
        }
      });
      await test.step("3. Open the portfolio", async () => {
        await holdings.open(main);
        await expect(holdings.items).toHaveCount(6);
        await expect(holdings.items.filter({ hasText: "Quantity: 1" })).toHaveCount(6);
      });
    });
  });

  test("SCRUM-31 TC-009: a cost in USD is saved in both currencies", async ({ page, cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await withRates(rate(), async () => {
      await test.step("1. Add the card", async () => {
        await form.open(card.cardId);
        await form.add({ cost: "10", currency: "USD" });
        await expect(form.status).toContainText("Added 1 to Main.");
      });
      await test.step("2. Open the portfolio in USD", async () => {
        await holdings.open(main);
        await expect(holdings.items).toContainText("Cost per unit: $10.00");
      });
      await test.step("3. Select VND", async () => {
        await show(page, "VND");
        await expect(holdings.items).toContainText("Cost per unit: 260,000 ₫");
      });
    });
  });

  test("SCRUM-31 TC-010: a cost in VND is saved in both currencies", async ({ page, cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await withRates(rate(), async () => {
      await test.step("1. Add the card", async () => {
        await form.open(card.cardId);
        await form.add({ cost: "260000", currency: "VND" });
        await expect(form.status).toContainText("Added 1 to Main.");
      });
      await test.step("2. Open the portfolio in VND", async () => {
        await holdings.open(main);
        await show(page, "VND");
        await expect(holdings.items).toContainText("Cost per unit: 260,000 ₫");
      });
      await test.step("3. Select USD", async () => {
        await show(page, "USD");
        await expect(holdings.items).toContainText("Cost per unit: $10.00");
      });
    });
  });

  test("SCRUM-31 TC-016: no cost and zero cost stay apart", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await withRates(rate(), async () => {
      await form.open(card.cardId);
      await test.step("1. Add the card twice without a cost", async () => {
        await form.add();
        await expect(form.status).toContainText("Added 1 to Main.");
        await form.add();
        await expect(form.status).toContainText("Added 1 to an existing holding in Main.");
      });
      await test.step("2. Add it with a cost of 0", async () => {
        await form.add({ cost: "0" });
        await expect(form.status).toHaveText("Added 1 to Main. View portfolio");
        await holdings.open(main);
        await expect(holdings.items).toHaveCount(2);
        await expect(holdings.items.filter({ hasText: "Cost per unit: —" })).toContainText("Quantity: 2");
        await expect(holdings.items.filter({ hasText: "Cost per unit: $0.00" })).toContainText("Quantity: 1");
      });
    });
  });

  test("SCRUM-31 TC-019: the rate falls back to the nearest date", async ({ page, cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    const rates = [
      { date: daysAgo(20), usdVnd: 26_000 },
      { date: daysAgo(5), usdVnd: 27_000 },
    ];
    await withRates(rates, async () => {
      await form.open(card.cardId);
      await test.step("1. A date after the earlier rate, with no rate of its own", async () => {
        await form.add({ date: daysAgo(10), cost: "10" });
        await expect(form.status).toContainText("Added 1 to Main.");
      });
      await test.step("2. A date before every rate", async () => {
        // The first stored rate is the nearest later one.
        await form.add({ date: daysAgo(40), cost: "10" });
        await expect(form.submit).toBeEnabled();
        await expect(form.status).toContainText("Added 1 to Main.");
      });
      await holdings.open(main);
      await show(page, "VND");
      await expect(holdings.items).toHaveCount(2);
      await expect(holdings.items.filter({ hasText: `Bought: ${daysAgo(10)}` })).toContainText("260,000 ₫");
      await expect(holdings.items.filter({ hasText: `Bought: ${daysAgo(40)}` })).toContainText("260,000 ₫");
    });
  });

  test("SCRUM-31 TC-021: without a stored rate a cost is refused but a holding saves", async ({
    page,
    cards,
    form,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    await form.open(card.cardId);
    await test.step("1. Save with a cost", async () => {
      await form.add({ cost: "10" });
      await expect(form.alerts).toHaveText(
        "No exchange rate is stored, so a cost cannot be saved. Clear the cost to save without it.",
      );
      const second = await page.context().newPage();
      const portfolio = new HoldingsPage(second);
      await portfolio.open(main);
      await expect(portfolio.heading).toHaveText("Main");
      await expect(portfolio.items).toHaveCount(0);
      await second.close();
    });
    await test.step("2. Clear the cost and save", async () => {
      await form.add({ cost: "" });
      await expect(form.status).toContainText("Added 1 to Main.");
    });
  });

  test("SCRUM-31 TC-022: the VND total uses today's rate, or is not shown", async ({
    page,
    cards,
    form,
    holdings,
    main,
  }) => {
    const card = await cards([
      { finish: "Normal", checks: [{ date: daysAgo(1) }], price: { date: daysAgo(10), usd: 12.34 } },
    ]);
    await form.open(card.cardId);
    await form.add({ quantity: "2" });
    await expect(form.status).toContainText("Added 2 to Main.");
    await withRates(rate(), async () => {
      await test.step("1. Select VND and open the portfolio", async () => {
        await holdings.open(main);
        await show(page, "VND");
        await expect(holdings.total).toHaveText("Total value: 642,000 ₫");
        await expect(holdings.main.getByText("Prices are US market values converted to Vietnamese dong.")).toBeVisible();
      });
    });
    await test.step("2. Remove all rates and reload", async () => {
      await page.reload();
      await expect(holdings.total).toHaveText("The total in VND is unavailable right now.");
    });
  });
});
