import { expect, test } from "@playwright/test";
import { daysAgo } from "../../helpers/dates";
import { withSearchCards } from "../../helpers/search-price";

test("SCRUM-29 TC-010: less than a day of history shows no change", async ({ page }) => {
  await withSearchCards(page, { Young: [{ finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(0), usd: 3 } }] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Young")).toHaveCount(1);
    });

    await test.step("2. Read the row", async () => {
      await expect(row("Young").getByTestId("row-price")).toHaveText("$3.00");
      await expect(row("Young").getByTestId("row-change")).toHaveText("\u2014");
    });
  });
});
