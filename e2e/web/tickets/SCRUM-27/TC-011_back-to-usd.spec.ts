import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { signInAs } from "../../helpers/sign-in";
import { TopBarPage } from "../../pages/top-bar.page";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-27 TC-011: switching back to USD is saved", async ({ page, browser }) => {
  const account = await createVerifiedAccount("currency-back");
  const topBar = new TopBarPage(page);
  try {
    // Precondition: the profile currency is VND.
    await signInAs(page, account);
    await topBar.chooseCurrency("VND");
    // A reload shows the profile's value, which wins over the browser's: proof it was saved.
    await page.reload();
    await expect(topBar.currency).toBeEnabled();
    await expect(topBar.currency).toHaveValue("VND");
    await test.step("1. Pick USD", async () => {
      await topBar.chooseCurrency("USD");
      await page.reload();
      await expect(topBar.currency).toBeEnabled();
      await expect(topBar.currency).toHaveValue("USD");
    });
    await test.step("2. Sign in from a fresh browser", async () => {
      const context = await browser.newContext();
      const second = await context.newPage();
      await signInAs(second, account);
      const secondBar = new TopBarPage(second);
      await expect(secondBar.currency).toBeEnabled();
      await expect(secondBar.currency).toHaveValue("USD");
      await context.close();
    });
  } finally {
    await deleteAccount(account);
  }
});
