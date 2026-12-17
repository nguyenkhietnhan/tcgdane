import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-26 TC-015: a data date later than now is not stale", async ({ page }) => {
  const tomorrow = daysAgo(-1);
  await withPriceCard(page, [{ finish: "Normal", checks: [{ date: tomorrow }] }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the variant's line", async () => {
      await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(tomorrow)}`]);
    });
  });
});
