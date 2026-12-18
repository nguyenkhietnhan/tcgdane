import { accountConfigured } from "../../helpers/account";
import { addPortfolios, removePortfolio } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-87 TC-008: deleting a portfolio that is already gone says so", async ({ account, portfolios }) => {
  const [binder] = await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();
  await expect(portfolios.item("Binder")).toBeVisible();

  await test.step("1. Delete the portfolio from elsewhere", async () => {
    await removePortfolio(binder);
  });
  await test.step('2. Choose "Delete" on the page', async () => {
    await portfolios.delete("Binder");
    await expect(portfolios.alert).toHaveText("That portfolio no longer exists.");
    await expect(portfolios.item("Binder")).toHaveCount(0);
    await expect(portfolios.item("Main")).toBeVisible();
  });
});
