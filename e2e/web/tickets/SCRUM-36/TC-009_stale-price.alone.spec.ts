// Alone: this stores exchange rates, which other tests expect to be absent.
import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo } from "../../helpers/dates";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";
import { withRates } from "../../helpers/rate-seed";
import { HoldingsPage } from "../../pages/holdings.page";

const rate = [{ date: daysAgo(0), usdVnd: 25_000 }];

test.skip(!accountConfigured, "Needs the local Supabase");
test.use({ timezoneId: "UTC" });

test("SCRUM-36 TC-009: a save is refused when the price changed elsewhere", async ({
  page,
  cards,
  form: _signedIn,
  holdings,
  main,
}) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId);
  const second = new HoldingsPage(await page.context().newPage());
  await holdings.open(main);
  await second.open(main);
  await withRates(rate, async () => {
    await test.step("1. Open Edit in tab 1", async () => {
      await holdings.edit();
      await expect(holdings.price).toBeVisible();
    });
    await test.step("2. In tab 2 set a price and save", async () => {
      await second.setPrice("15");
      await expect(second.items).toContainText("Manual price: $15.00");
    });
    await test.step("3. In tab 1 set a price and save", async () => {
      await holdings.price.fill("20");
      await holdings.save.click();
      await expect(holdings.alerts).toHaveText(
        "This holding changed, so nothing was saved. Its current values are shown.",
      );
      await expect(holdings.items).toContainText("Manual price: $15.00");
    });
  });
});
