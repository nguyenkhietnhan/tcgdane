// Alone: this stores exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { withRates } from "../../helpers/rate-seed";

const rate = [{ date: daysAgo(0), usdVnd: 25_000 }];

test.skip(!accountConfigured, "Needs the local Supabase");
test.use({ timezoneId: "UTC" });

test("SCRUM-36 TC-008: a holding with no market price can be given one", async ({
  cards,
  form: _signedIn,
  holdings,
  main,
}) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId, { quantity: 2 });
  const unpriced = holdings.main.getByText("1 holding has no price and counts as zero.");
  await withRates(rate, async () => {
    await test.step("1. Open the portfolio", async () => {
      await holdings.open(main);
      await expect(unpriced).toBeVisible();
    });
    await test.step("2. Set a price and save", async () => {
      await holdings.setPrice("5");
      await expect(holdings.items).toContainText("Value: $10.00");
      await expect(holdings.total).toHaveText("Total value: $10.00");
      await expect(unpriced).toHaveCount(0);
    });
  });
});
