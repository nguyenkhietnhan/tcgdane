import { expect, test } from "@playwright/test";
import { openMenu } from "../../helpers/menu";
import { TopBarPage } from "../../pages/top-bar.page";

test.use({ viewport: { width: 375, height: 700 } });

test("SCRUM-27 TC-021: the selector is reachable on a small screen", async ({ page }) => {
  const topBar = new TopBarPage(page);
  await test.step("1. Open a page and press Menu", async () => {
    await page.goto("/");
    await expect(topBar.currency).toBeHidden();
    await openMenu(topBar.menuButton);
    await expect(topBar.currency).toBeVisible();
    await topBar.chooseCurrency("VND");
    await page.reload();
    await openMenu(topBar.menuButton);
    await expect(topBar.currency).toBeEnabled();
    await expect(topBar.currency).toHaveValue("VND");
  });
});
