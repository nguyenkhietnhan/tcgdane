import { removePortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test("SCRUM-30 TC-023: an account with no portfolio can create one", async ({ account, portfolios }) => {
  await removePortfolios(account.id);

  await test.step('1. Open the Portfolio page', async () => {
    await portfolios.goto();
    await expect(portfolios.empty).toBeVisible();
    await expect(portfolios.create).toBeVisible();
  });
  await test.step('2. Create a portfolio', async () => {
    await portfolios.createPortfolio("Binder");
    await expect(portfolios.item("Binder")).toBeVisible();
  });
});
