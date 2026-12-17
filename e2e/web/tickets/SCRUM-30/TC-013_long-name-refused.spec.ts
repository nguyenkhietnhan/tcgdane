import { accountConfigured } from "../../helpers/account";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-013: a name over 100 characters is refused and kept", async ({ portfolios }) => {
  const long = "a".repeat(101);

  await test.step('1. Submit a long name', async () => {
    await portfolios.createPortfolio(long);
    await expect(portfolios.alert).toHaveText("Use at most 100 characters.");
    await expect(portfolios.nameField).toHaveValue(long);
    // A refused save does not reread the list, so reload before counting.
    await portfolios.goto();
    await expect(portfolios.items).toHaveCount(1);
  });
});
