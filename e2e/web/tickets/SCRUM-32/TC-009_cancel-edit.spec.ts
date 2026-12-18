import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-009: cancelling an edit changes nothing", async ({ page, cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit and change the quantity", async () => {
    await holdings.edit();
    await holdings.quantity.fill("5");
  });
  await test.step("2. Choose Cancel", async () => {
    await holdings.cancel.click();
    await expect(holdings.save).toHaveCount(0);
    await expect(holdings.items).toContainText("Quantity: 1");
  });
  await page.reload();
  await expect(holdings.items).toContainText("Quantity: 1");
});
