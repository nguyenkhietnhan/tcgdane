import { accountConfigured } from "../../helpers/account";
import { expect, test } from "../../fixtures/portfolio";

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-022: a second portfolio named Main can be deleted", async ({ portfolios }) => {
  await test.step('1. Create a portfolio', async () => {
    await portfolios.createPortfolio("Main");
    await expect(portfolios.item("Main")).toHaveCount(2);
    await expect(portfolios.item("Main").filter({ hasText: "Default" })).toHaveCount(1);
  });
  await test.step('2. Delete the one without "Default"', async () => {
    await portfolios.items.filter({ hasNotText: "Default" }).getByRole("button", { name: "Delete" }).click();
    await expect(portfolios.items).toHaveCount(1);
    await expect(portfolios.item("Main")).toContainText("Default");
  });
});
