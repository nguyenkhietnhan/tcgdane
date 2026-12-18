import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { runVariant, withRecordedRuns } from "../../helpers/price-run";
import { withSearchCards } from "../../helpers/search-price";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-86 TC-015: search result prices do not change", async ({ page }) => {
  await withRecordedRuns(["2026-01-02"], async (source) => {
    await withSearchCards(page, { Missed: [runVariant(source)] }, async (search, term, row) => {
      await test.step("1. Search for the card", async () => {
        await search.open("/");
        await search.type(term);
        await expect(row("Missed")).toHaveCount(1);
        await expect(row("Missed").getByTestId("row-price")).toHaveText("$5.00");
      });
      await test.step("2. Look at the one-day change", async () => {
        await expect(row("Missed").getByTestId("row-change")).toHaveText("$0.00 (0.00%)");
      });
    });
  });
});
