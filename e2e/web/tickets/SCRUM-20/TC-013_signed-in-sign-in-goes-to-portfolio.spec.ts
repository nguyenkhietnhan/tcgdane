import { expect, test } from "@playwright/test";
import { createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { SignInPage } from "../../pages/sign-in.page";
test.describe("signed-in user on sign-in", () => {
  let account: TestAccount;
  test.beforeEach(async () => {
    account = await createVerifiedAccount("tc013");
  });
  test.afterEach(async () => {
    await deleteAccount(account);
  });

  test("SCRUM-20 TC-013: a signed-in user opening sign-in without a return path goes to the portfolio", async ({ page }) => {
    const signIn = new SignInPage(page);
    await signIn.goto();
    await signIn.fillAndSubmit(account.email, account.password);
    await expect(page).toHaveURL(/\/portfolio$/);

    await test.step("1. Open /sign-in", async () => {
      await page.goto("/sign-in");
      await expect(page).toHaveURL(/\/portfolio$/);
    });
  });
});
