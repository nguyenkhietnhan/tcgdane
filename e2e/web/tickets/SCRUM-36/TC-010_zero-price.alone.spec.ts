// Alone: this stores exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";
import { withRates } from "../../helpers/rate-seed";

const rate = [{ date: daysAgo(0), usdVnd: 25_000 }];

test.skip(!accountConfigured, "Needs the local Supabase");
test.use({ timezoneId: "UTC" });

test("SCRUM-36 TC-010: a price of 0 is valid", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId);
  await withRates(rate, async () => {
    await holdings.open(main);
    await test.step("1. Set a price of 0 and save", async () => {
      await holdings.setPrice("0");
      await expect(holdings.items).toContainText("Manual price: $0.00");
      await expect(holdings.items).toContainText("Value: $0.00");
      await expect(holdings.total).toHaveText("Total value: $0.00");
    });
  });
});
