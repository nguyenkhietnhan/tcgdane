import { expect, test } from "../../fixtures/portfolio";

test("SCRUM-30 TC-012: a blank name is refused", async ({ portfolios }) => {
  await test.step('1. Submit a name of only spaces', async () => {
    await portfolios.createPortfolio("   ");
    await expect(portfolios.alert).toHaveText("Enter a name.");
    // A refused save does not reread the list, so reload before counting.
    await portfolios.goto();
    await expect(portfolios.items).toHaveCount(1);
  });
});
