import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";

test.skip(!accountConfigured, "Needs the local Supabase");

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
    await expect(holdings.main).not.toContainText(/value|gain/i);
  });
});
