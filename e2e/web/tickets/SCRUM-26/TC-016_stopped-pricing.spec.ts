import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-26 TC-016: a variant the source stopped pricing keeps its date and is stale", async ({ page }) => {
  const last = daysAgo(30);
  await withPriceCard(page, [{ finish: "Normal", checks: [{ date: last }] }], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.pricesSection).toBeVisible();
    });
    await test.step("2. Read the variant's line", async () => {
      await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(last)} Stale`]);
    });
  });
});
