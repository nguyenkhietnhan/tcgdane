import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-018: duplicate names are allowed", async ({ account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();

  await test.step('1. Create another portfolio', async () => {
    await portfolios.createPortfolio("Binder");
    await expect(portfolios.item("Binder")).toHaveCount(2);
  });
});
