/** A new verified account, signed in and on the portfolio page, removed after the test. */
import { test as base } from "@playwright/test";
import { createVerifiedAccount, deleteAccount, type TestAccount } from "../helpers/account";
import { signInAs } from "../helpers/sign-in";
import { PortfolioPage } from "../pages/portfolio.page";

export const test = base.extend<{ account: TestAccount; portfolios: PortfolioPage }>({
  account: async ({}, use) => {
    const account = await createVerifiedAccount("portfolio");
    await use(account);
    await deleteAccount(account);
  },
  portfolios: async ({ page, account }, use) => {
    await signInAs(page, account);
    await use(new PortfolioPage(page));
  },
});

export { expect } from "@playwright/test";
