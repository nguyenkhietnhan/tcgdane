import { expect, test } from "@playwright/test";
import { SignInPage } from "../../pages/sign-in.page";

// This case asks the auth service, so the app must be wired to a Supabase
// (the e2e-web CI job does this; locally set E2E_SUPABASE_URL and run the app
// with the same Supabase in apps/web/.env.local).
test("SCRUM-19 TC-008: an email with no account shows the same error as a wrong password", async ({ page }) => {
  test.skip(!process.env.E2E_SUPABASE_URL, "needs the app wired to a Supabase (E2E_SUPABASE_URL)");

  // Precondition: no account exists for this address.
  const email = `no.account.${Date.now()}@example.com`;
  const signIn = new SignInPage(page);

  await test.step("1. Open the sign-in page", async () => {
    await signIn.goto();
    await expect(signIn.heading).toBeVisible();
  });

  await test.step("2-3. Enter an email with no account and any password, then submit", async () => {
    await signIn.fillAndSubmit(email, "Password123");
    await expect(signIn.formError).toHaveText("The email or password is incorrect.");
  });

  // Overall: the page does not say which emails have accounts, and the user stays signed out.
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(signIn.email).toHaveValue(email);
});
