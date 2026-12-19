import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-36 TC-006: the form shows the saved price and other edits keep it", async ({
  cards,
  form: _signedIn,
  holdings,
  main,
}) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId, { quantity: 2, override_usd: 16, override_vnd: 400_000, override_currency: "VND" });
  await holdings.open(main);
  await test.step("1. Choose Edit", async () => {
    await holdings.edit();
    await expect(holdings.price).toHaveValue("400000");
    await expect(holdings.priceCurrency).toHaveValue("VND");
  });
  await test.step("2. Change the quantity and save", async () => {
    await holdings.quantity.fill("3");
    await holdings.save.click();
    // The form closes on any answer, so wait for it and for no "nothing was saved" notice.
    await expect(holdings.save).toHaveCount(0);
    await expect(holdings.alerts).toHaveCount(0);
    await expect(holdings.items).toContainText("Quantity: 3");
    await expect(holdings.items).toContainText("Manual price: $16.00");
    await expect(holdings.items).toContainText("Value: $48.00");
  });
  await test.step("3. Choose Edit again", async () => {
    await holdings.edit();
    await expect(holdings.price).toHaveValue("400000");
    await expect(holdings.priceCurrency).toHaveValue("VND");
  });
});
