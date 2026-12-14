import { expect, test } from "@playwright/test";
import { SignUpPage } from "../../pages/sign-up.page";

// Test titles start with the ticket and the manual test case ID in
// planning/testcases/. Validation fails before any call to Supabase, so these
// tests need no database, no email and no Supabase variables.

test.describe("sign-up form validation", () => {
  test("SCRUM-18 TC-008: a password of 7 characters is rejected as too weak", async ({ page }) => {
    const signUp = new SignUpPage(page);

    await test.step("1. Open the sign-up page", async () => {
      await signUp.goto();
      await expect(signUp.heading).toBeVisible();
      await expect(signUp.submit).toBeVisible();
    });

    await test.step("2. Enter an unused email and a password of 7 characters", async () => {
      await signUp.email.fill("new.user2@example.com");
      await signUp.password.fill("1234567");
    });

    await test.step("3. Submit the form", async () => {
      await signUp.submit.click();
      await expect(signUp.passwordError).toHaveText("Use at least 8 characters.");
    });

    // Step 4 (the account list) has no browser-visible effect. The page staying
    // on the form, with no "Check your email" message, shows no account was made.
    await test.step("4. No account is created", async () => {
      await expect(signUp.checkEmailHeading).toHaveCount(0);
      await expect(signUp.submit).toBeVisible();
    });
  });

  test("SCRUM-18 TC-009: a malformed email shows an error on the email field", async ({ page }) => {
    const signUp = new SignUpPage(page);

    await test.step("1. Open the sign-up page", async () => {
      await signUp.goto();
      await expect(signUp.heading).toBeVisible();
      await expect(signUp.submit).toBeVisible();
    });

    await test.step("2. Enter a malformed email and a valid password", async () => {
      await signUp.email.fill("not-an-email");
      await signUp.password.fill("12345678");
    });

    await test.step("3. Submit the form", async () => {
      await signUp.submit.click();
      await expect(signUp.emailError).toHaveText("Enter a valid email address.");
      await expect(signUp.email).toHaveAttribute("aria-invalid", "true");
    });

    await expect(signUp.checkEmailHeading).toHaveCount(0);
  });
});
