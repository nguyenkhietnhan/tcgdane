import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withSearchCards } from "../../helpers/search-price";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-29 TC-004: an unchanged price is zero and neutral", async ({ page }) => {
  await withSearchCards(page, { Flat: [{ finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(5), usd: 10 } }] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Flat")).toHaveCount(1);
    });

    await test.step("2. Read the change", async () => {
      const change = row("Flat").getByTestId("row-change");
      await expect(change).toHaveText("$0.00 (0.00%)");
      await expect(change).toHaveAttribute("data-direction", "flat");
      await expect(change).not.toHaveCSS("color", "rgb(15, 107, 47)");
      await expect(change).not.toHaveCSS("color", "rgb(179, 38, 30)");
    });
  });
});
