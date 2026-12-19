import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { costOf, priced } from "../../helpers/holding-values";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-34 TC-008: no portfolio gain/loss when no holding qualifies", async ({ cards, form, holdings, main }) => {
  void form; // Signs the collector in.
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId);
  await test.step("1. Open the portfolio page", async () => {
    await holdings.open(main);
    await expect(holdings.total).toHaveText("Total value: $12.34");
    await expect(holdings.gain).toHaveCount(0);
    await expect(holdings.main.getByText(/Gain\/loss covers/)).toHaveCount(0);
  });
});
