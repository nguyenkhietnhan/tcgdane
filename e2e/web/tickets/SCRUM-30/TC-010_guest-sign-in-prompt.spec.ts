import { expect, test } from "@playwright/test";
import { PortfolioPage } from "../../pages/portfolio.page";

test("SCRUM-30 TC-010: a signed-out visitor sees the sign-in prompt", async ({ page }) => {
  await test.step('1. Open the Portfolio page', async () => {
    await page.goto("/portfolio");
    await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
    const portfolios = new PortfolioPage(page);
    await expect(portfolios.items).toHaveCount(0);
    await expect(portfolios.heading).toHaveCount(0);
  });
});
