import { expect, test } from "@playwright/test";
import { TopBarPage } from "../../pages/top-bar.page";

test.describe("currency selector", () => {
  test("SCRUM-27 TC-001: the selector offers USD and VND, with USD by default", async ({ page }) => {
    const topBar = new TopBarPage(page);
    await test.step("1. Open the home page", async () => {
      await page.goto("/");
      await expect(topBar.currency).toBeEnabled();
    });
    await test.step("2. Read the currency selector", async () => {
      await expect(topBar.currency.locator("option")).toHaveText(["USD", "VND"]);
      await expect(topBar.currency).toHaveValue("USD");
    });
  });

  test("SCRUM-27 TC-002: a visitor's choice stays on later pages and after reload", async ({ page }) => {
    const topBar = new TopBarPage(page);
    await test.step("1. Open the home page", async () => {
      await page.goto("/");
      await expect(topBar.currency).toBeEnabled();
    });
    await test.step("2. Pick a currency", async () => {
      await topBar.chooseCurrency("VND");
      await expect(topBar.currency).toHaveValue("VND");
    });
    await test.step("3. Open another page", async () => {
      await page.goto("/sets");
      await expect(topBar.currency).toBeEnabled();
      await expect(topBar.currency).toHaveValue("VND");
    });
    await test.step("4. Reload", async () => {
      await page.reload();
      await expect(topBar.currency).toBeEnabled();
      await expect(topBar.currency).toHaveValue("VND");
    });
  });
});
