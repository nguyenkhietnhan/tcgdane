import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { openMenu } from "../../helpers/menu";
import { signInAs } from "../../helpers/sign-in";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-27 TC-018: after signing out the browser's last choice applies", async ({ page }) => {
  const account = await createVerifiedAccount("currency-out");
  const topBar = new TopBarPage(page);
  try {
    await test.step("1. Sign in and pick a currency", async () => {
      await signInAs(page, account);
      await topBar.chooseCurrency("VND");
      await expect(topBar.currency).toHaveValue("VND");
    });
    await test.step("2. Sign out", async () => {
      await openMenu(topBar.accountButton);
      await topBar.signOut.click();
      await page.waitForURL((url) => url.pathname === "/");
      await page.reload();
      await openMenu(topBar.accountButton);
      await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
      await expect(topBar.currency).toBeEnabled();
      await expect(topBar.currency).toHaveValue("VND");
    });
  } finally {
    await deleteAccount(account);
  }
});
