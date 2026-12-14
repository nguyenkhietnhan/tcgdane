import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";

// Needs a verified account, made through the Supabase admin API; skipped without it.
test.describe("sign-in return path", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("return");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-004: a guest signs in from the prompt and returns to the page", async ({ page }) => {
    const signIn = new SignInPage(page);

    await test.step("1. Open /portfolio", async () => {
      await page.goto("/portfolio");
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
    });

    await test.step("2. Press Sign in", async () => {
      await page.getByRole("main").getByRole("link", { name: "Sign in" }).click();
      await expect(page).toHaveURL(/\/sign-in\?next=%2Fportfolio$/);
      await expect(signIn.heading).toBeVisible();
    });

    await test.step("3. Enter the account's email and password and submit", async () => {
      await signIn.fillAndSubmit(account.email, account.password);
      await expect(page).toHaveURL(/\/portfolio$/);
      await expect(page.getByRole("heading", { name: "Portfolio", level: 1 })).toBeVisible();
    });
  });

  test("SCRUM-20 TC-006: a signed-in user opening sign-in with a valid return path is sent there", async ({ page }) => {
    const signIn = new SignInPage(page);
    await signIn.goto();
    await signIn.fillAndSubmit(account.email, account.password);
    await expect(page).toHaveURL(/\/portfolio$/);

    await test.step("1. Open /sign-in?next=/explore", async () => {
      await page.goto("/sign-in?next=/explore");
      await expect(page).toHaveURL(/\/explore$/);
    });
  });

  test("SCRUM-20 TC-007: invalid return paths are ignored", async ({ page }) => {
    const signIn = new SignInPage(page);
    const invalid = [
      { step: "1. Open /sign-in?next=https://example.com and sign in", next: "https%3A%2F%2Fexample.com" },
      { step: "2. Repeat with next=//example.com", next: "%2F%2Fexample.com" },
      { step: "3. Repeat with a path containing a backslash", next: "%2F%5Cexample.com" },
    ];

    for (const { step, next } of invalid) {
      await test.step(step, async () => {
        await page.context().clearCookies();
        await page.goto(`/sign-in?next=${next}`);
        await signIn.fillAndSubmit(account.email, account.password);
        await expect(page).toHaveURL(/\/portfolio$/);
        expect(new URL(page.url()).origin).toBe(new URL(test.info().project.use.baseURL ?? page.url()).origin);
      });
    }
  });
});
