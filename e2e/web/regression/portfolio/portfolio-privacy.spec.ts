import { createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test.describe("portfolio privacy", () => {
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
