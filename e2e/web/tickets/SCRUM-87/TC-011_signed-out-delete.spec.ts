import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-87 TC-011: a signed-out delete goes to sign-in", async ({ page, account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();
  await expect(portfolios.item("Binder")).toBeVisible();

  await test.step("1. Remove the session", async () => {
    await page.context().clearCookies();
  });
  await test.step('2. Choose "Delete"', async () => {
    await portfolios.delete("Binder");
    await expect(page).toHaveURL("/sign-in?next=%2Fportfolio");
  });
});
