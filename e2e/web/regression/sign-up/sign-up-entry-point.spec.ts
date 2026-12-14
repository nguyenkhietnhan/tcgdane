import { expect, test, type Locator } from "@playwright/test";
import { SignUpPage } from "../../pages/sign-up.page";

// A signed-out visitor needs no account and no Supabase for this.
// A click made before the page has hydrated does nothing, so open a menu
// by clicking until its button reports it is expanded.
async function openMenu(button: Locator) {
  await expect(async () => {
    if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
}

test.describe("sign-up entry point", () => {
  test("SCRUM-18 TC-013: a signed-out visitor reaches sign-up from the top bar and the mobile menu", async ({ page }) => {
    const signUp = new SignUpPage(page);

    await test.step("1. Open the app on a desktop-width screen and open the Account menu", async () => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto("/");
      await openMenu(page.getByRole("button", { name: "Account" }));
      await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
    });

    await test.step("2. Select the sign-up link", async () => {
      await page.getByRole("link", { name: "Sign up" }).click();
      await expect(page).toHaveURL(/\/sign-up$/);
      await expect(signUp.heading).toBeVisible();
    });

    await test.step("3. Open the app on a mobile-width screen and open the mobile menu", async () => {
      await page.setViewportSize({ width: 375, height: 700 });
      await page.goto("/");
      await openMenu(page.getByRole("button", { name: "Menu" }));
      await openMenu(page.getByRole("button", { name: "Account" }));
      await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
    });

    await test.step("4. Select the sign-up link", async () => {
      await page.getByRole("link", { name: "Sign up" }).click();
      await expect(page).toHaveURL(/\/sign-up$/);
      await expect(signUp.heading).toBeVisible();
    });
  });
});
