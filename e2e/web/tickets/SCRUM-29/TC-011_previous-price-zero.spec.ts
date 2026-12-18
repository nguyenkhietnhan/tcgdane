import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { moved, withSearchCards } from "../../helpers/search-price";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-29 TC-011: a previous price of zero shows a dash for the percent", async ({ page }) => {
  await withSearchCards(page, { Free: [moved("Normal", 0, 1)] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Free")).toHaveCount(1);
    });

    await test.step("2. Read the row", async () => {
      await expect(row("Free").getByTestId("row-price")).toHaveText("$1.00");
      await expect(row("Free").getByTestId("row-change")).toHaveText("\u25B2 +$1.00 (\u2014)");
    });
  });
});
