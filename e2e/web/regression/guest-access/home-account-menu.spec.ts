import { expect, test } from "@playwright/test";
import { accountConfigured, createVerifiedAccount, deleteAccount, type TestAccount } from "../../helpers/account";
import { openMenu } from "../../helpers/menu";
import { SignInPage } from "../../pages/sign-in.page";

// The account menu in the top bar is read at request time (SCRUM-49).
test.describe("home page account menu", () => {
  test("SCRUM-49 TC-002: a signed-out visitor sees the home page and the signed-out menu", async ({ page }) => {
    // Precondition: a fresh browser context has no session.
    await test.step("1. Open /", async () => {
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "TCG Dane", level: 1 })).toBeVisible();
      await expect(page.getByText("Pokémon TCG portfolio tracker. Coming soon.")).toBeVisible();
    });

    await test.step("2. Look at the account menu in the top bar", async () => {
      const header = page.getByRole("banner");
      await openMenu(header.getByRole("button", { name: "Account" }));
      await expect(header.getByRole("link", { name: "Sign in" })).toBeVisible();
      await expect(header.getByRole("link", { name: "Sign up" })).toBeVisible();
      await expect(header.getByText(/Signed in as/)).toHaveCount(0);
    });
  });

  test.describe("signed in", () => {
    // Needs a verified account, made through the Supabase admin API; skipped without it.
    test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

    let account: TestAccount;
    test.beforeEach(async () => {
      account = await createVerifiedAccount("tc003");
    });
    test.afterEach(async () => {
      await deleteAccount(account);
    });

    test("SCRUM-49 TC-003: a signed-in user sees their email in the top bar on the home page", async ({ page }) => {
      // Precondition: a verified account, signed in.
      const signIn = new SignInPage(page);
      await signIn.goto();
      await signIn.fillAndSubmit(account.email, account.password);
      await expect(page).toHaveURL(/\/portfolio$/);

      await test.step("1. Open /", async () => {
        await page.goto("/");
        await expect(page.getByRole("heading", { name: "TCG Dane", level: 1 })).toBeVisible();
      });

      await test.step("2. Look at the account menu", async () => {
        const header = page.getByRole("banner");
        await openMenu(header.getByRole("button", { name: "Account" }));
        await expect(header.getByText(`Signed in as ${account.email}`)).toBeVisible();
        await expect(header.getByRole("button", { name: "Sign out" })).toBeVisible();
      });
    });
  });
});
