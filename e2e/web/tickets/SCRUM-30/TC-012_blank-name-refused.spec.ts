import { accountConfigured } from "../../helpers/account";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-012: a blank name is refused", async ({ portfolios }) => {
  await test.step('1. Submit a name of only spaces', async () => {
    await portfolios.createPortfolio("   ");
    await expect(portfolios.alert).toHaveText("Enter a name.");
    // A refused save does not reread the list, so reload before counting.
    await portfolios.goto();
    await expect(portfolios.items).toHaveCount(1);
  });
});
