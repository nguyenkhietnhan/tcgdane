import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { PortfolioPage } from "../../pages/portfolio.page";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-020: renaming a portfolio deleted elsewhere says so", async ({ context, account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();

  // The second tab shares the session.
  const second = new PortfolioPage(await context.newPage());
  await second.goto();
  await expect(portfolios.item("Binder")).toBeVisible();

  await test.step('1. Delete Binder in the second tab', async () => {
    await second.delete("Binder");
    await expect(second.item("Binder")).toHaveCount(0);
  });
  await test.step('2. Rename Binder in the first tab', async () => {
    await portfolios.startRename("Binder");
    await portfolios.saveRename("Binder", "For sale");
    await expect(portfolios.alert).toHaveText("That portfolio no longer exists.");
    await expect(portfolios.items).toHaveCount(1);
    await expect(portfolios.item("Binder")).toHaveCount(0);
  });
});
