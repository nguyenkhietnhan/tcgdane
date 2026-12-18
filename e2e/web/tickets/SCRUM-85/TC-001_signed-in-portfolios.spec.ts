import { expect, test } from "../../fixtures/portfolio";
import { accountConfigured } from "../../helpers/account";

test.describe("portfolio after sign-in", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-85 TC-001: a signed-in collector sees their portfolios after sign-in", async ({ page, portfolios }) => {
    await test.step("1. Sign in", async () => {
      // The portfolios fixture signs a new verified account in through the sign-in page.
      await expect(page).toHaveURL(/\/portfolio$/);
    });
    await test.step("2. Read the page", async () => {
      await expect(portfolios.heading).toBeVisible();
      await expect(portfolios.items).toHaveCount(1);
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toHaveCount(0);
    });
  });
});
