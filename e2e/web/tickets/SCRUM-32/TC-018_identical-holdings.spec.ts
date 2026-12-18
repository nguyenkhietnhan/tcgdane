import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-018: holdings made identical by an edit both stay", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdCard(main, card.cardId, { condition: "LP" });
  await holdings.open(main);
  await test.step("1. Edit one to the other's condition and save", async () => {
    await holdings.edit("Condition: LP");
    await holdings.condition.selectOption("NM");
    await holdings.save.click();
    await expect(holdings.save).toHaveCount(0);
    await expect(holdings.items.filter({ hasText: "Condition: NM" })).toHaveCount(2);
    await expect(holdings.items).toHaveCount(2);
  });
});
