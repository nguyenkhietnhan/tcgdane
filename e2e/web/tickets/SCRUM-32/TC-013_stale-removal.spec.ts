import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { changeHoldings, holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-013: a stale removal is not applied", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Choose Remove", async () => {
    await holdings.remove();
    await expect(holdings.confirmation).toBeVisible();
  });
  await test.step("2. Change the holding elsewhere", async () => {
    await changeHoldings(main, { quantity: 4 });
  });
  await test.step("3. Confirm", async () => {
    await holdings.confirmRemove.click();
    await expect(holdings.alerts).toHaveText(
      "This holding changed, so it was not removed. Its current values are shown.",
    );
    await expect(holdings.items).toContainText("Quantity: 4");
  });
});
