import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";

// Needs a verified account, made through the Supabase admin API; skipped without it.
test.describe("default page", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("tc009");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-009: a missing, empty or too long return path uses the default page", async ({ page }) => {
    const signIn = new SignInPage(page);
    const cases = [
      { step: "1. Open /sign-in and sign in", path: "/sign-in" },
      { step: "2. Open /sign-in?next= and sign in", path: "/sign-in?next=" },
      { step: "3. Open /sign-in?next=/ followed by 2000 characters and sign in", path: `/sign-in?next=/${"a".repeat(2000)}` },
    ];

    for (const { step, path } of cases) {
      await test.step(step, async () => {
        await page.context().clearCookies();
        await page.goto(path);
        await signIn.fillAndSubmit(account.email, account.password);
        await expect(page).toHaveURL(/\/portfolio$/);
      });
    }
  });
});
