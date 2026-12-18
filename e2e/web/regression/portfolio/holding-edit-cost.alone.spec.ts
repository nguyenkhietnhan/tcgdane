// Alone: this stores exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { withRates } from "../../helpers/rate-seed";
import { TopBarPage } from "../../pages/top-bar.page";

test.describe("Editing a holding's cost", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-32 TC-003: a new cost is converted at the purchase date's rate", async ({
    page,
    cards,
    form: _signedIn,
    holdings,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    await holdCard(main, card.cardId, { purchase_date: daysAgo(30) });
    const rates = [
      { date: daysAgo(30), usdVnd: 25_000 },
      { date: daysAgo(0), usdVnd: 26_000 },
    ];
    await withRates(rates, async () => {
      await holdings.open(main);
      await test.step("1. Choose Edit and enter a cost", async () => {
        await holdings.edit();
        await holdings.cost.fill("10");
        await holdings.costCurrency.selectOption("USD");
      });
      await test.step("2. Save", async () => {
        await holdings.save.click();
        await expect(holdings.items).toContainText("Cost per unit: $10.00");
      });
      await test.step("3. Switch the currency to VND", async () => {
        await new TopBarPage(page).chooseCurrency("VND");
        await expect(holdings.items).toContainText("Cost per unit: 250,000 ₫");
      });
    });
  });
});
