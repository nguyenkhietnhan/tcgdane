import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { moved, withSearchCards } from "../../helpers/search-price";
import { openMenu } from "../../helpers/menu";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-29 TC-014: a signed-out visitor sees price and change", async ({ page }) => {
  await withSearchCards(page, { Public: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
    await test.step("1. Search for the card", async () => {
      await search.open("/");
      await search.type(term);
      await expect(row("Public")).toHaveCount(1);
    });

    await test.step("2. Read the row without signing in", async () => {
      await expect(row("Public").getByTestId("row-price")).toHaveText("$12.50");
      await expect(row("Public").getByTestId("row-change")).toHaveText("\u25B2 +$2.50 (+25.00%)");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(row("Public")).not.toContainText("Sign in");
      await expect(page).toHaveURL("/");
      await openMenu(page.getByRole("button", { name: "Account" }));
      await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    });
  });
});
