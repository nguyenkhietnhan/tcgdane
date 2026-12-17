import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withPriceCard } from "../../helpers/price-card";
import { TopBarPage } from "../../pages/top-bar.page";

const NOTE = "Prices are US market values converted to Vietnamese dong.";

test.describe("converted-values note", () => {
  test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-27 TC-005: with VND the card page notes that values are converted", async ({ page }) => {
    const topBar = new TopBarPage(page);
    await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Pick a currency", async () => {
        await topBar.chooseCurrency("VND");
        await expect(card.pricesSection).toContainText(NOTE);
      });
      await test.step("3. Reload", async () => {
        await page.reload();
        await expect(card.pricesSection).toContainText(NOTE);
      });
    });
  });

  test("SCRUM-27 TC-013: the note appears and disappears on switching", async ({ page }) => {
    const topBar = new TopBarPage(page);
    await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
      await open();
      await expect(card.pricesSection).toBeVisible();
      await expect(card.pricesSection).not.toContainText(NOTE);
      await test.step("1. Pick VND", async () => {
        await topBar.chooseCurrency("VND");
        await expect(card.pricesSection).toContainText(NOTE);
      });
      await test.step("2. Pick USD", async () => {
        await topBar.chooseCurrency("USD");
        await expect(card.pricesSection).not.toContainText(NOTE);
      });
    });
  });
});
