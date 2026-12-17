import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withPriceCard } from "../../helpers/price-card";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

// Needs a database with no stored rates, as CI builds it (locally: `npx supabase db reset`).
test("SCRUM-27 TC-016: pages work before any rate is stored", async ({ page }) => {
  const topBar = new TopBarPage(page);
  // Precondition: no stored rates.
  const key = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY as string;
  const rates = await fetch(`${process.env.E2E_SUPABASE_URL}/rest/v1/fx_rate?select=rate_date&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  expect(await rates.json(), "needs a database with no stored rates").toEqual([]);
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
