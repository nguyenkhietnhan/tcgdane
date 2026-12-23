import { expect, test } from "@playwright/test";
import { moved, withSearchCards } from "../../helpers/search-price";

test("SCRUM-29 TC-006: the row price matches the card page", async ({ page }) => {
  await withSearchCards(page, { Match: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Match")).toContainText("Normal");
      await expect(row("Match").getByTestId("row-price")).toHaveText("$12.50");
    });

    await test.step("2. Open the row", async () => {
      await row("Match").click();
      await expect(page).toHaveURL(/\/cards\/\d+$/);
      await expect(page.getByTestId("price-box").getByTestId("price")).toHaveText("$12.50");
    });
  });
});
