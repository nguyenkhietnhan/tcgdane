import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

// Needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY; skipped without them.
test.describe("portfolio privacy", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-30 TC-011: another collector's portfolios are not shown", async ({ portfolios }) => {
    // The signed-in account is collector B; A only exists with the portfolio "Secret".
    const other = await createVerifiedAccount("portfolio-other");
    try {
      await addPortfolios(other.id, ["Secret"]);

      await test.step("1. Sign in as account B and open Portfolio", async () => {
        await portfolios.goto();
        await expect(portfolios.items).toHaveCount(1);
        await expect(portfolios.item("Main")).toBeVisible();
        await expect(portfolios.item("Secret")).toHaveCount(0);
      });
    } finally {
      await deleteAccount(other);
    }
  });
});
