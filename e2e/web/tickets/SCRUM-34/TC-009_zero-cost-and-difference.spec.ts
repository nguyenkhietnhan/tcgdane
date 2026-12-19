import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { costOf, priced } from "../../helpers/holding-values";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-34 TC-009: a zero cost has no percent and no difference has no sign", async ({
  cards,
  form,
  holdings,
  main,
}) => {
  void form; // Signs the collector in.
  const free = await cards([priced(5)]);
  const even = await cards([priced(10)]);
  await holdCard(main, free.cardId, costOf(0));
  await holdCard(main, even.cardId, costOf(10));
  await test.step("1. Open the portfolio page", async () => {
    await holdings.open(main);
    await expect(holdings.item(free.name).getByText("Gain/loss:")).toHaveText("Gain/loss: +$5.00");
    await expect(holdings.item(even.name).getByText("Gain/loss:")).toHaveText("Gain/loss: $0.00 (0.00%)");
  });
});
