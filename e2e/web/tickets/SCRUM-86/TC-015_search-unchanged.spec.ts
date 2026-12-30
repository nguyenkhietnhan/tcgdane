import { expect, test } from "@playwright/test";
import { runVariant, withRecordedRuns } from "../../helpers/price-run";
import { withSearchCards } from "../../helpers/search-price";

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
        // Yesterday of the last check was never recorded, so there is no one-day change (SCRUM-150).
        await expect(row("Missed").getByTestId("row-change")).toHaveText("\u2014");
      });
    });
  });
});
