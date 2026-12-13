import { expect, test } from "@playwright/test";
import { SignUpPage } from "../../pages/sign-up.page";

// Test titles start with the ticket and the manual test case ID in
// planning/testcases/. Validation fails before any call to Supabase, so these
// tests need no database, no email and no Supabase variables.

test.describe("sign-up form validation", () => {
  test("SCRUM-18 TC-008: a password of 7 characters is rejected as too weak", async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.goto();
    await signUp.fillAndSubmit("new.user2@example.com", "1234567");

    await expect(signUp.passwordError).toHaveText("Use at least 8 characters.");
    await expect(page.getByRole("heading", { name: "Check your email" })).toHaveCount(0);
  });

  test("SCRUM-18 TC-009: a malformed email shows an error on the email field", async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.goto();
    await signUp.fillAndSubmit("not-an-email", "12345678");

    await expect(signUp.emailError).toHaveText("Enter a valid email address.");
    await expect(page.getByRole("heading", { name: "Check your email" })).toHaveCount(0);
  });
});
