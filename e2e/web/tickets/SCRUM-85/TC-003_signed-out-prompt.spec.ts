import { expect, test } from "@playwright/test";
import { PortfolioPage } from "../../pages/portfolio.page";

test("SCRUM-85 TC-003: a signed-out visitor sees the sign-in prompt", async ({ page }) => {
  await test.step("1. Open the portfolio page", async () => {
    await page.goto("/portfolio");
    await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
    await expect(new PortfolioPage(page).heading).toHaveCount(0);
  });
  // Step 2 (read the server log) is manual: a browser cannot see it.
});
