import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

const two = () => [
  { finish: "Holofoil", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 5 } },
  { finish: "Normal", checks: [{ date: daysAgo(0) }], prices: [{ date: daysAgo(40), usd: 1 }, { date: daysAgo(3), usd: 2 }] },
];

test("SCRUM-28 TC-007: picking the other variant changes the chart", async ({ page }) => {
  await withPriceCard(page, two(), async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await card.chartReady();
      await expect(card.variantSelect.locator("option:checked")).toHaveText("Holofoil · en");
      await expect(card.chartText).toContainText("Lowest $5.00, highest $5.00.");
    });
    await test.step("2. Pick the other variant", async () => {
      const before = (await card.chartLine.getAttribute("points"))!;
      await card.variantSelect.selectOption({ label: "Normal · en" });
      await expect(card.chartText).toContainText("Normal · en,");
      await expect(card.chartText).toContainText("Lowest $1.00, highest $2.00.");
      await expect(card.chartLine).not.toHaveAttribute("points", before);
    });
  });
});
