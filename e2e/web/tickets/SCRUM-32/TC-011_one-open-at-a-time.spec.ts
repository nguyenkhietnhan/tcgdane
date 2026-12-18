import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-011: only one edit form or confirmation is open at a time", async ({ cards, form: _signedIn, holdings, main }) => {
  const first = await cards([{ finish: "Normal" }]);
  const second = await cards([{ finish: "Normal" }]);
  await holdCard(main, first.cardId);
  await holdCard(main, second.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit on the first", async () => {
    await holdings.edit(first.name);
    await expect(holdings.save).toHaveCount(1);
  });
  await test.step("2. Choose Remove on the second", async () => {
    await holdings.remove(second.name);
    await expect(holdings.save).toHaveCount(0);
    await expect(holdings.confirmation).toHaveCount(1);
    await expect(holdings.confirmation).toContainText(second.name);
  });
});
