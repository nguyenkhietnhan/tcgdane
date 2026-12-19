import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

import { priced } from "../../helpers/holding-values";

test("SCRUM-34 TC-015: small prices and large quantities add up exactly", async ({ cards, form, holdings, main }) => {
  void form; // Signs the collector in.
  const small = await cards([priced(0.1)]);
  const many = await cards([priced(0.07)]);
  await holdCard(main, small.cardId, { quantity: 3 });
  await holdCard(main, many.cardId, { quantity: 100_000 });
  await test.step("1. Open the portfolio page", async () => {
    await holdings.open(main);
    await expect(holdings.item(small.name)).toContainText("Value: $0.30");
    await expect(holdings.item(many.name)).toContainText("Value: $7,000.00");
    await expect(holdings.total).toHaveText("Total value: $7,000.30");
  });
});
