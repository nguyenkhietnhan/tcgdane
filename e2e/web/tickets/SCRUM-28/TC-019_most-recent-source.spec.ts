import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-019: only the source checked most recently is used", async ({ page }) => {
  const today = daysAgo(0);
  const variant = {
    finish: "Normal",
    checks: [{ date: daysAgo(3) }, { date: today, source: "tcgdex" }],
    prices: [{ date: daysAgo(3), usd: 3 }, { date: daysAgo(10), usd: 9, source: "tcgdex" }],
  };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.priceLines).toHaveText([`Normal · en: $9.00 · Last updated ${shownDate(today)}`]);
    });
  });
});
