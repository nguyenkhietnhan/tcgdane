import { expect, test } from "@playwright/test";

// A signed-out visitor needs no account and no database rows for these.
test.describe("guest browsing", () => {
  test("SCRUM-20 TC-001: a guest opens home, Explore and Sets without a sign-in redirect", async ({ page }) => {
    // Precondition: a fresh browser context has no session.
    await test.step("1. Open /", async () => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });

    await test.step("2. Open /explore", async () => {
      await page.goto("/explore");
      await expect(page).toHaveURL(/\/explore$/);
      await expect(page.getByRole("heading", { name: "Explore", level: 1 })).toBeVisible();
    });

    await test.step("3. Open /sets", async () => {
      await page.goto("/sets");
      await expect(page).toHaveURL(/\/sets$/);
      await expect(page.getByRole("heading", { name: "Sets", level: 1 })).toBeVisible();
    });
  });

  test("SCRUM-20 TC-003: a guest opening the portfolio sees a sign-in prompt", async ({ page }) => {
    await test.step("1. Open /portfolio", async () => {
      await page.goto("/portfolio");
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
      // The sections stay, so a guest can still navigate.
      await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Explore" })).toBeVisible();
    });

    await test.step("2. Read the links in the prompt", async () => {
      const prompt = page.getByRole("main");
      await expect(prompt.getByRole("link", { name: "Sign in" })).toHaveAttribute(
        "href",
        "/sign-in?next=%2Fportfolio",
      );
      await expect(prompt.getByRole("link", { name: "Create an account" })).toHaveAttribute(
        "href",
        "/sign-up?next=%2Fportfolio",
      );
    });
  });
});
