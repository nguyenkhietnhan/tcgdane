import { expect, test } from "@playwright/test";

// A signed-out visitor needs no account and no database rows for this.
test("SCRUM-20 TC-012: the return path is kept when switching between sign-in, sign-up and password reset", async ({ page }) => {
  const main = page.getByRole("main");

  await test.step("1. Open /sign-in?next=/portfolio", async () => {
    await page.goto("/sign-in?next=/portfolio");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });

  // The first visit to a page can be slow while the dev server compiles it, so wait longer for the URL.
  await test.step("2. Follow the link to sign-up", async () => {
    await main.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveURL(/\/sign-up\?next=%2Fportfolio$/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  });

  await test.step("3. Go back and follow the forgot-password link", async () => {
    await page.goBack();
    await expect(page).toHaveURL(/\/sign-in\?next=\/portfolio$/);
    await main.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password\?next=%2Fportfolio$/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  });
});
