import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";

test.skip(!accountConfigured, "Needs the local Supabase");
// The add form's date is the browser's today, which the seeded holding must match.
test.use({ timezoneId: "UTC" });

test("SCRUM-36 TC-012: an overridden holding is never merged into", async ({ cards, form, holdings, main }) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId, {
    purchase_date: daysAgo(0),
    override_usd: 15,
    override_vnd: 375_000,
    override_currency: "USD",
  });
  await test.step("1. Add the same variant, condition, date and cost from the card page", async () => {
    await form.open(card.cardId);
    await form.add();
    await expect(form.viewPortfolio).toBeVisible();
  });
  await test.step("2. Open the portfolio", async () => {
    await holdings.open(main);
    await expect(holdings.items).toHaveCount(2);
    await expect(holdings.items.filter({ hasText: "Manual price" })).toHaveCount(1);
  });
  await test.step("3. Clear the manual price", async () => {
    await holdings.setPrice("", "USD", "Manual price");
    await expect(holdings.items.filter({ hasText: "Manual price" })).toHaveCount(0);
    await expect(holdings.items).toHaveCount(2);
  });
});
