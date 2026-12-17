import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-024: all of many portfolios are listed", async ({ account, portfolios }) => {
  const names = Array.from({ length: 50 }, (_, index) => `Box ${index + 1}`);
  await addPortfolios(account.id, names);

  await test.step('1. Open the Portfolio page', async () => {
    await portfolios.goto();
    await expect(portfolios.items).toHaveCount(51);
    await expect(portfolios.item("Box 50")).toBeVisible();
  });
});
