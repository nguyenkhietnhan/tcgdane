import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-008: clearing the cost removes it", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId, { cost_usd: 10, cost_vnd: 250000, cost_currency: "USD" });
  await holdings.open(main);
  await expect(holdings.items).toContainText("Cost per unit: $10.00");
  await test.step("1. Choose Edit, clear the cost and save", async () => {
    await holdings.edit();
    await holdings.cost.fill("");
    await holdings.save.click();
    await expect(holdings.items).toContainText("Cost per unit: —");
  });
});
