import { expect, test } from "@playwright/test";

test.describe("footer build version", () => {
  test("SCRUM-67 TC-003: the footer shows the build version on a page", async ({ page }) => {
    // Precondition: the app is running; the build has a version value, or shows the local placeholder.
    let version = "";

    await test.step("1. Open the home page", async () => {
      await page.goto("/");
      await expect(page.getByRole("contentinfo")).toBeVisible();
    });

    await test.step("2. Read the footer", async () => {
      const value = page.getByRole("contentinfo").getByTestId("app-version");
      await expect(value).toBeVisible();
      await expect(value).toHaveText(/\S/);
      version = (await value.textContent()) ?? "";
    });

    await test.step("3. Open another page", async () => {
      await page.goto("/sets");
      const value = page.getByRole("contentinfo").getByTestId("app-version");
      await expect(value).toBeVisible();
      await expect(value).toHaveText(version);
    });

    // Overall: the footer with the build version is visible on any page. The stable number in production
    // and the pre-release number on the dev preview are checked by hand after a deploy.
    await expect(page.getByRole("contentinfo")).toContainText("TCG Dane");
  });
});
