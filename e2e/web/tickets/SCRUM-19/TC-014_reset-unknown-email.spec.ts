import { expect, test } from "@playwright/test";
import { ForgotPasswordPage } from "../../pages/forgot-password.page";
import { SignInPage } from "../../pages/sign-in.page";

// This case asks the auth service, so the app must be wired to a Supabase
// (the e2e-web CI job does this; locally set E2E_SUPABASE_URL and run the app
// with the same Supabase in apps/web/.env.local).
test("SCRUM-19 TC-014: a reset request for an unknown email gets the same neutral message", async ({ page }) => {
  test.skip(!process.env.E2E_SUPABASE_URL, "needs the app wired to a Supabase (E2E_SUPABASE_URL)");

  // Precondition: no account exists for this address.
  const email = `no.account.${Date.now()}@example.com`;
  const signIn = new SignInPage(page);
  const forgot = new ForgotPasswordPage(page);

  await test.step("1. Open the sign-in page and choose forgot password", async () => {
    await signIn.goto();
    await signIn.forgotPassword.click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(forgot.heading).toBeVisible();
  });

  await test.step("2. Enter the email and submit", async () => {
    await forgot.fillAndSubmit(email);
    await expect(forgot.confirmation).toContainText(
      "If an account exists for that email, we sent a link to reset the password.",
    );
  });

  // Overall: the answer is the same as for a real account, so nothing reveals whether one exists.
  await expect(forgot.email).toHaveCount(0);
});
