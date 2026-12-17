import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-26 TC-014: the newest check date across sources is shown", async ({ page }) => {
  const today = daysAgo(0);
  await withPriceCard(page, [
    { finish: "Normal", checks: [{ date: daysAgo(10), source: "a-source" }, { date: today, source: "e2e-source" }, { date: daysAgo(10) }] },
  ], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the variant's line", async () => {
      await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(today)}`]);
    });
  });
});
