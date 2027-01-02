import { expect, test } from "@playwright/test";
import { createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";

test.describe("signed-in portfolio", () => {
  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("tc005");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-005: a signed-in user sees no sign-in prompt on the portfolio", async ({ page }) => {
    const signIn = new SignInPage(page);
    await signIn.goto();
    await signIn.fillAndSubmit(account.email, account.password);
    await expect(page).toHaveURL(/\/portfolio$/);

    await test.step("1. Open /portfolio", async () => {
      await page.goto("/portfolio");
      await expect(page.getByRole("heading", { name: "Portfolio", level: 1 })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toHaveCount(0);
    });
  });
});
