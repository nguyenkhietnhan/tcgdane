import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { call } from "../../helpers/browse-seed";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-36 TC-011: with no exchange rate a new price is refused", async ({
  cards,
  form: _signedIn,
  holdings,
  main,
}) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId);
  expect(await call("GET", "fx_rate?select=rate_date&limit=1"), "needs a database with no rate").toEqual([]);
  await holdings.open(main);
  await test.step("1. Set a price and save", async () => {
    await holdings.setPrice("15");
    await expect(holdings.price).toHaveAccessibleDescription(
      "No exchange rate is stored, so a manual price cannot be saved. Clear the price to save without it.",
    );
  });
  await test.step("2. Reload", async () => {
    await holdings.open(main);
    await expect(holdings.items).toContainText("Value: $12.34");
    await expect(holdings.items).not.toContainText("Manual price");
  });
});
