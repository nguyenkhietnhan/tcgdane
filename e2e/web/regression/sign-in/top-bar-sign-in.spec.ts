import { expect, test } from "@playwright/test";
import { openMenu } from "../../helpers/menu";
import { SignInPage } from "../../pages/sign-in.page";

// A signed-out visitor needs no account and no database rows for this.
test.describe("sign-in entry point", () => {
  test("SCRUM-19 TC-018: a signed-out visitor reaches the sign-in page from the top bar", async ({ page }) => {
    const signIn = new SignInPage(page);

    await test.step("1. Open the home page", async () => {
      await page.goto("/");
      await openMenu(page.getByRole("button", { name: "Account" }));
      await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
    });

    await test.step("2. Choose the sign-in item", async () => {
      await page.getByRole("link", { name: "Sign in" }).click();
      await expect(page).toHaveURL(/\/sign-in$/);
      await expect(signIn.heading).toBeVisible();
    });
  });
});
