import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-019: cancelling a rename changes nothing", async ({ page, account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();

  await test.step('1. Choose "Rename", type a new name, choose "Cancel"', async () => {
    await portfolios.startRename("Binder");
    await portfolios.renameField("Binder").fill("For sale");
    await portfolios.cancelRename();
    await expect(portfolios.item("Binder")).toBeVisible();
    await page.reload();
    await expect(portfolios.item("Binder")).toBeVisible();
    await expect(portfolios.item("For sale")).toHaveCount(0);
  });
});
