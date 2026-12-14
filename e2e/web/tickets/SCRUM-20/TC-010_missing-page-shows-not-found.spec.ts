import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";

// Needs a verified account, made through the Supabase admin API; skipped without it.
test.describe("missing return page", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("tc010");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-010: a return path to a missing page shows the not-found page", async ({ page }) => {
    const signIn = new SignInPage(page);

    await test.step("1. Open /sign-in?next=/does-not-exist and sign in", async () => {
      await page.goto("/sign-in?next=/does-not-exist");
      await signIn.fillAndSubmit(account.email, account.password);
      await expect(page).toHaveURL(/\/does-not-exist$/);
      await expect(page.getByRole("heading", { name: "Page not found", level: 1 })).toBeVisible();
      await expect(page.getByText("There is nothing at this address.")).toBeVisible();
    });
  });
});
