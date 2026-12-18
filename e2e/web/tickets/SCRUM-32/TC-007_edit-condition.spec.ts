import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-007: the condition of an ungraded card can be changed", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit, pick a condition and save", async () => {
    await holdings.edit();
    await holdings.condition.selectOption("LP");
    await holdings.save.click();
    await expect(holdings.items).toContainText("Condition: LP");
  });
});
