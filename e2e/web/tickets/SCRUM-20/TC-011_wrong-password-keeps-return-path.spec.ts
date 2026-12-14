import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";

// Needs a verified account, made through the Supabase admin API; skipped without it.
test.describe("wrong password", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("tc011");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-011: a wrong password keeps the return path", async ({ page }) => {
    const signIn = new SignInPage(page);

    await test.step("1. Open /portfolio and press Sign in", async () => {
      await page.goto("/portfolio");
      await page.getByRole("main").getByRole("link", { name: "Sign in" }).click();
      await expect(signIn.heading).toBeVisible();
    });

    await test.step("2. Submit a wrong password", async () => {
      await signIn.fillAndSubmit(account.email, "WrongPassword999");
      await expect(signIn.formError).toHaveText("The email or password is incorrect.");
    });

    await test.step("3. Submit the correct password", async () => {
      await signIn.fillAndSubmit(account.email, account.password);
      await expect(page).toHaveURL(/\/portfolio$/);
      await expect(page.getByRole("heading", { name: "Portfolio", level: 1 })).toBeVisible();
    });
  });
});
