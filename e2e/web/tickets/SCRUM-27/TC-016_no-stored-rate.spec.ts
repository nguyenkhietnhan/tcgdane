import { expect, test } from "@playwright/test";
import { call } from "../../helpers/db";
import { withPriceCard } from "../../helpers/price-card";
import { TopBarPage } from "../../pages/top-bar.page";

// Needs a database with no stored rates, as every run makes it.
test("SCRUM-27 TC-016: pages work before any rate is stored", async ({ page }) => {
  const topBar = new TopBarPage(page);
  // Precondition: no stored rates.
  const rates = await call("GET", "fx_rate?select=rate_date&limit=1");
  expect(rates, "needs a database with no stored rates").toEqual([]);
  await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
    await test.step("1. Pick VND and open a card page", async () => {
      await open();
      await topBar.chooseCurrency("VND");
      await open();
      await expect(card.pricesSection).toContainText("Prices are US market values converted to Vietnamese dong.");
      await expect(topBar.currency).toHaveValue("VND");
      await expect(page.getByRole("heading", { name: "Something went wrong" })).toHaveCount(0);
    });
  });
});
