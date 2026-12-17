import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-015: an invalid rename keeps the old name", async ({ page, account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();

  await test.step('1. Rename Binder to a blank name', async () => {
    await portfolios.startRename("Binder");
    await portfolios.saveRename("Binder", "   ");
    await expect(portfolios.alert).toHaveText("Enter a name.");
  });
  await test.step('2. Reload the page', async () => {
    await page.reload();
    await expect(portfolios.item("Binder")).toBeVisible();
  });
});
