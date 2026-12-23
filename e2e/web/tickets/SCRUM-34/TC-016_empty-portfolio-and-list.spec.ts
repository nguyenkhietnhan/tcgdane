import { expect, test } from "../../fixtures/holding";

test("SCRUM-34 TC-016: an empty portfolio and the portfolio list show no values", async ({
  page,
  form,
  holdings,
  main,
}) => {
  void form; // Signs the collector in.
  await test.step("1. Open the portfolio page", async () => {
    await holdings.open(main);
    await expect(holdings.main.getByText("Nothing is in this portfolio yet. Open a card to add it.")).toBeVisible();
    await expect(holdings.total).toHaveCount(0);
    await expect(holdings.gain).toHaveCount(0);
  });
  await test.step("2. Open /portfolio", async () => {
    await page.goto("/portfolio");
    await expect(holdings.main.getByRole("link", { name: "Main", exact: true })).toBeVisible();
    // The table has a Value column (SCRUM-141); an empty collection states no figure in it.
    await expect(holdings.main).not.toContainText(/total value|gain/i);
    await expect(holdings.main.getByTestId("portfolio-row")).not.toContainText(/[$₫]/);
  });
});
