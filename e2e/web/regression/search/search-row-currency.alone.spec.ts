import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { withRates } from "../../helpers/rate-seed";
import { moved, withSearchCards } from "../../helpers/search-price";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// These store exchange rates, which other tests expect to be absent, so they run alone.
test.describe("search row prices in VND", () => {
  const rates = [{ date: daysAgo(0), usdVnd: 25000 }];
  const note = "Prices are US market values converted to Vietnamese dong.";

  test("SCRUM-29 TC-007: VND rows show the converted price, change and note", async ({ page }) => {
    await withRates(rates, () =>
      withSearchCards(page, { Dong: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
        const topBar = new TopBarPage(page);
        await test.step("1. Select VND", async () => {
          await search.open("/");
          await topBar.chooseCurrency("VND");
          await expect(topBar.currency).toHaveValue("VND");
        });

        await test.step("2. Search for the card", async () => {
          await search.waitUntilReady();
          await search.type(term);
          await expect(row("Dong").getByTestId("row-price")).toHaveText("313,000 \u20ab");
          await expect(row("Dong").getByTestId("row-change")).toHaveText("\u25B2 +63,000 \u20ab (+25.00%)");
          await expect(search.panel).toContainText(note);
        });
      }),
    );
  });

  test("SCRUM-29 TC-009: a new currency applies on the next search", async ({ page }) => {
    await withRates(rates, () =>
      withSearchCards(page, { Switch: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
        const topBar = new TopBarPage(page);
        await test.step("1. Search for the card", async () => {
          await search.open("/");
          await search.type(term);
          await expect(row("Switch").getByTestId("row-price")).toHaveText("$12.50");
        });

        await test.step("2. Select VND", async () => {
          await topBar.chooseCurrency("VND");
          await expect(topBar.currency).toHaveValue("VND");
        });

        await test.step("3. Search for the card again", async () => {
          // Going back to the box, with the same text, asks again.
          await search.waitUntilReady();
          await expect(row("Switch").getByTestId("row-price")).toHaveText("313,000 \u20ab");
        });
      }),
    );
  });
});
