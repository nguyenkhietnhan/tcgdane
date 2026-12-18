import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-010: invalid values are refused and kept in the form", async ({ page, cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit and enter an invalid quantity and cost", async () => {
    await holdings.edit();
    await holdings.quantity.fill("0");
    await holdings.cost.fill("1.234");
    await holdings.costCurrency.selectOption("USD");
  });
  await test.step("2. Save", async () => {
    await holdings.save.click();
    await expect(holdings.alerts).toHaveText([
      "Enter a whole number from 1 to 100,000.",
      "Enter an amount from 0 to 1,000,000 with at most 2 decimals, without commas.",
    ]);
    await expect(holdings.quantity).toHaveValue("0");
    await expect(holdings.cost).toHaveValue("1.234");
  });
  await test.step("3. Choose Cancel", async () => {
    await holdings.cancel.click();
    await page.reload();
    await expect(holdings.items).toContainText("Quantity: 1");
    await expect(holdings.items).toContainText("Cost per unit: —");
  });
});
