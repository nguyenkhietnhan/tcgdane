import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-017: non-English variants are not offered in the chart", async ({ page }) => {
  const today = daysAgo(0);
  await withPriceCard(page, [
    { finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(40), usd: 1 } },
    { finish: "Normal", language: "ja" },
  ], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.priceLines).toHaveText([
        `Normal · en: $1.00 · Last updated ${shownDate(today)}`,
        "Normal · ja: Insufficient data",
      ]);
      await expect(card.variantSelect.getByRole("option")).toHaveText(["Normal · en"]);
    });
  });
});
