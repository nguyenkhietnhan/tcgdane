import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-014: removing the last holding shows the empty state", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Remove it and confirm", async () => {
    await holdings.remove();
    await holdings.confirmRemove.click();
    await expect(holdings.main).toContainText("Nothing is in this portfolio yet. Open a card to add it.");
    await expect(holdings.items).toHaveCount(0);
    await expect(holdings.total).toHaveCount(0);
  });
});
