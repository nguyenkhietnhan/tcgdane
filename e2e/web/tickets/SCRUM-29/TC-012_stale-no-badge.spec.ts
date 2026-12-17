import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withSearchCards } from "../../helpers/search-price";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-29 TC-012: a stale price has no badge in the row", async ({ page }) => {
  await withSearchCards(page, { Old: [{ finish: "Normal", checks: [{ date: daysAgo(10) }], price: { date: daysAgo(12), usd: 4 } }] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Old")).toHaveCount(1);
    });

    await test.step("2. Read the row", async () => {
      await expect(row("Old").getByTestId("row-price")).toHaveText("$4.00");
      await expect(row("Old")).not.toContainText("Stale");
    });
  });
});
