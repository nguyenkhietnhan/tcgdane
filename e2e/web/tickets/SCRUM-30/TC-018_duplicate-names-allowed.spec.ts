import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

test("SCRUM-30 TC-018: duplicate names are allowed", async ({ account, portfolios }) => {
  await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();

  await test.step('1. Create another portfolio', async () => {
    await portfolios.createPortfolio("Binder");
    await expect(portfolios.item("Binder")).toHaveCount(2);
  });
});
