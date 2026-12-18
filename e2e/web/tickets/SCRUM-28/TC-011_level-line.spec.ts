import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-011: an unchanged price draws a level line", async ({ page }) => {
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 2.5 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.chartText).toHaveText(
        `Normal · en, ${shownDate(daysAgo(30))} $2.50 to ${shownDate(daysAgo(0))} $2.50. Lowest $2.50, highest $2.50.`,
      );
      const points = (await card.chartLine.getAttribute("points"))!.split(" ");
      expect(points).toHaveLength(31);
      expect(new Set(points.map((point) => point.split(",")[1])).size).toBe(1);
    });
  });
});
