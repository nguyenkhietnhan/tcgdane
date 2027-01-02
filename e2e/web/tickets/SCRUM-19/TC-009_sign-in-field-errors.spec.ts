import { expect, test } from "@playwright/test";
import { SignInPage } from "../../pages/sign-in.page";

// Validation fails before any call to the server's sign-in, so this needs no database.
test("SCRUM-19 TC-009: empty or badly formed sign-in fields show an error on that field", async ({ page }) => {
  const signIn = new SignInPage(page);

  await test.step("1. Open the sign-in page", async () => {
    await signIn.goto();
    await expect(signIn.heading).toBeVisible();
  });

  await test.step("2. Submit with an empty email", async () => {
    await signIn.fillAndSubmit("", "Password123");
    await expect(signIn.emailError).toHaveText("Enter a valid email address.");
  });

  await test.step("3. Submit with a badly formed email", async () => {
    // A fresh page, so the error below can only come from this submit.
    await signIn.goto();
    await expect(signIn.emailError).toHaveCount(0);
    await signIn.fillAndSubmit("not-an-email", "Password123");
    await expect(signIn.emailError).toHaveText("Enter a valid email address.");
  });

  await test.step("4. Submit with an empty password", async () => {
    await signIn.goto();
    await expect(signIn.passwordError).toHaveCount(0);
    await signIn.fillAndSubmit("a@example.com", "");
    await expect(signIn.passwordError).toHaveText("Enter your password.");
  });

  // Overall: each invalid input shows an error on its own field and nobody is signed in.
  await expect(page).toHaveURL(/\/sign-in$/);
});
