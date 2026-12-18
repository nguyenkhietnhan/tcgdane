import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-017: a graded card has no condition field", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }], ["Normal"]);
  await holdCard(main, card.cardId, { condition: null });
  await holdings.open(main);
  await test.step("1. Choose Edit", async () => {
    await holdings.edit();
    await expect(holdings.quantity).toBeVisible();
    await expect(holdings.condition).toHaveCount(0);
  });
});
