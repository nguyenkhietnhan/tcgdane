import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { moved, withSearchCards } from "../../helpers/search-price";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-29 TC-008: VND without a stored rate shows dashes", async ({ page }) => {
  // Needs a database with no stored rates, as CI builds it: only the tests that run alone store one.
  await withSearchCards(page, { NoRate: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
    const topBar = new TopBarPage(page);
    await test.step("1. Select VND", async () => {
      await search.open("/");
      await topBar.chooseCurrency("VND");
      await expect(topBar.currency).toHaveValue("VND");
    });

    await test.step("2. Search for the card", async () => {
      await search.waitUntilReady();
      await search.type(term);
      await expect(row("NoRate").getByTestId("row-price")).toHaveText("\u2014");
      await expect(row("NoRate").getByTestId("row-change")).toHaveText("\u2014");
      await expect(row("NoRate")).not.toContainText("$");
      await expect(row("NoRate")).not.toContainText("\u20ab");
    });
  });
});
