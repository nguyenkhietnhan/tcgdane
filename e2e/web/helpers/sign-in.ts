/** Signs a test account in through the sign-in page. */
import { expect, type Page } from "@playwright/test";
import { SignInPage } from "../pages/sign-in.page";
import type { TestAccount } from "./account";

export async function signInAs(page: Page, account: TestAccount) {
  const signIn = new SignInPage(page);
  await signIn.goto();
  await signIn.fillAndSubmit(account.email, account.password);
  await expect(page).toHaveURL(/\/portfolio$/);
}
