import { accountConfigured } from "../../helpers/account";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { expect, test } from "../../fixtures/portfolio";

// Needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY; skipped without them.
test.describe("portfolio create and rename", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-30 TC-001: a new account sees Main marked Default", async ({ portfolios }) => {
    await test.step("1. Open the Portfolio page", async () => {
      await portfolios.goto();
      await expect(portfolios.heading).toBeVisible();
    });
    await test.step("2. Read the list", async () => {
      await expect(portfolios.items).toHaveCount(1);
      await expect(portfolios.item("Main")).toContainText("Default");
    });
  });

  test("SCRUM-30 TC-002: create a portfolio", async ({ portfolios }) => {
    await test.step("1. Enter a name", async () => {
      await portfolios.nameField.fill("Binder");
    });
    await test.step('2. Choose "Create portfolio"', async () => {
      await portfolios.create.click();
      await expect(portfolios.item("Binder")).toBeVisible();
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(portfolios.items).toHaveCount(2);
      await expect(portfolios.nameField).toHaveValue("");
    });
  });

  test("SCRUM-30 TC-003: a rename is kept after a reload", async ({ page, account, portfolios }) => {
    await addPortfolios(account.id, ["Binder"]);
    await portfolios.goto();

    await test.step('1. Choose "Rename" on Binder', async () => {
      await portfolios.startRename("Binder");
      await expect(portfolios.renameField("Binder")).toBeVisible();
    });
    await test.step("2. Enter the new name and save", async () => {
      await portfolios.saveRename("Binder", "For sale");
      await expect(portfolios.item("For sale")).toBeVisible();
    });
    await test.step("3. Reload the page", async () => {
      await page.reload();
      await expect(portfolios.item("For sale")).toBeVisible();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
  });

  test("SCRUM-30 TC-014: the renamed default stays marked and cannot be deleted", async ({ portfolios }) => {
    await test.step('1. Rename "Main"', async () => {
      await portfolios.startRename("Main");
      await portfolios.saveRename("Main", "Vault");
      await expect(portfolios.item("Vault")).toContainText("Default");
    });
    await test.step("2. Look at its actions", async () => {
      await expect(portfolios.item("Vault").getByRole("button", { name: "Rename" })).toBeVisible();
      await expect(portfolios.item("Vault").getByRole("button", { name: "Delete" })).toHaveCount(0);
    });
  });
});
