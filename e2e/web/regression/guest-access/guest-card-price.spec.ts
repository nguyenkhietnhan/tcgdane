import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-012: a signed-out visitor sees prices and the chart", async ({ page }) => {
  // Precondition: not signed in (a fresh browser).
  const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 2 } };
  await withPriceCard(page, [variant], async (card, open) => {
    await test.step("1. Open the card page", async () => {
      await open();
      await expect(card.priceLines).toContainText(["$2.00"]);
      await expect(card.chartDrawing).toBeVisible();
      // The card and its prices need no sign-in; only adding it does, in a part of its own (SCRUM-31).
      await expect(card.main.getByRole("article").getByText(/sign in/i)).toHaveCount(0);
      await expect(card.main.getByRole("article")).toContainText("Prices");
    });
  });
});
