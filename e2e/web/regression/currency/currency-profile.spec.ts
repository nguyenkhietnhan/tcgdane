import { type Browser, expect, type Page, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { signInAs } from "../../helpers/sign-in";
import { TopBarPage } from "../../pages/top-bar.page";

/** A fresh browser with no saved choice. */
async function freshPage(browser: Browser): Promise<Page> {
  return (await browser.newContext()).newPage();
}

async function expectCurrency(page: Page, currency: "USD" | "VND") {
  const topBar = new TopBarPage(page);
  await expect(topBar.currency).toBeEnabled();
  await expect(topBar.currency).toHaveValue(currency);
}

test.describe("currency on the profile", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-27 TC-003: a collector's choice is saved on the profile", async ({ page, browser }) => {
    const account = await createVerifiedAccount("currency");
    try {
      await test.step("1. Sign in", async () => {
        await signInAs(page, account);
        await expectCurrency(page, "USD");
      });
      await test.step("2. Pick a currency", async () => {
        await new TopBarPage(page).chooseCurrency("VND");
        await expectCurrency(page, "VND");
      });
      await test.step("3. Sign in from a fresh browser with no choice", async () => {
        const second = await freshPage(browser);
        await signInAs(second, account);
        await expectCurrency(second, "VND");
        await second.context().close();
      });
      await test.step("4. In another fresh browser pick USD while signed out, then sign in", async () => {
        const third = await freshPage(browser);
        await third.goto("/");
        await new TopBarPage(third).chooseCurrency("USD");
        await signInAs(third, account);
        await expectCurrency(third, "VND");
        await third.context().close();
      });
    } finally {
      await deleteAccount(account);
    }
  });

  test("SCRUM-27 TC-004: one collector's choice does not change another's", async ({ page, browser }) => {
    const first = await createVerifiedAccount("currency-a");
    let second: TestAccount | undefined;
    try {
      second = await createVerifiedAccount("currency-b");
      const secondAccount = second;
      await test.step("1. Sign in as the first and pick a currency", async () => {
        await signInAs(page, first);
        await new TopBarPage(page).chooseCurrency("VND");
        await page.reload();
        await expectCurrency(page, "VND");
      });
      await test.step("2. In another browser sign in as the second", async () => {
        const other = await freshPage(browser);
        await signInAs(other, secondAccount);
        await expectCurrency(other, "USD");
        await other.context().close();
      });
    } finally {
      const accounts = second ? [first, second] : [first];
      await Promise.all(accounts.map(deleteAccount));
    }
  });
});
