import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-016: a checked variant without a saved price shows only its date", async ({ page }) => {
  const today = daysAgo(0);
  await withPriceCard(page, [{ finish: "Normal", checks: [{ date: today }] }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(today)}`]);
      await expect(card.chart).toHaveCount(0);
    });
  });
});
