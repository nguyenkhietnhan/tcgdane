import { accountConfigured } from "../../helpers/account";
import { addHolding, addPortfolios, removeOneHolding, removeSets, seedHeldCard } from "../../helpers/portfolio-seed";
import { expect, test as base } from "../../fixtures/portfolio";

// Needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY; skipped without them.
// "held" puts one holding in a new portfolio "Binder". It depends on "account" being set up after it,
// so the account (and its holding) is removed before the seeded card.
const test = base.extend<{ card: number; held: void }>({
  card: async ({}, use) => {
    const { seed, variantId } = await seedHeldCard();
    await use(variantId);
    await removeSets(seed);
  },
  held: async ({ card, account, portfolios }, use) => {
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await addHolding(binder, card);
    await portfolios.goto();
    await use();
  },
});

test.describe("portfolio delete", () => {
  test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

  test("SCRUM-30 TC-004: an empty portfolio is deleted without a question", async ({ account, portfolios }) => {
    await addPortfolios(account.id, ["Binder"]);
    await portfolios.goto();

    await test.step('1. Choose "Delete" on Binder', async () => {
      await portfolios.delete("Binder");
      await expect(portfolios.item("Binder")).toHaveCount(0);
      await expect(portfolios.confirmation).toHaveCount(0);
    });
  });

  test("SCRUM-30 TC-005: deleting a non-empty portfolio asks first", async ({ page, held: _, portfolios }) => {
    await test.step('1. Choose "Delete" on Binder', async () => {
      await portfolios.delete("Binder");
      await expect(portfolios.confirmation).toContainText("Delete “Binder”? Its 1 holding will be deleted too.");
      await page.reload();
      await expect(portfolios.item("Binder")).toContainText("1 holding");
    });
  });

  test("SCRUM-30 TC-006: confirming removes the portfolio", async ({ page, held: _, portfolios }) => {
    await portfolios.delete("Binder");

    await test.step('1. Choose "Delete portfolio"', async () => {
      await portfolios.confirmDelete.click();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
    await test.step("2. Reload the page", async () => {
      await page.reload();
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
  });

  test("SCRUM-30 TC-007: cancelling the confirmation removes nothing", async ({ page, held: _, portfolios }) => {
    await portfolios.delete("Binder");

    await test.step('1. Choose "Cancel"', async () => {
      await portfolios.confirmation.getByRole("button", { name: "Cancel" }).click();
      await expect(portfolios.confirmation).toHaveCount(0);
      await page.reload();
      await expect(portfolios.item("Binder")).toContainText("1 holding");
    });
  });

  test("SCRUM-30 TC-008: the default portfolio offers no Delete", async ({ portfolios }) => {
    await test.step('1. Look at the actions of "Main"', async () => {
      await expect(portfolios.item("Main").getByRole("button", { name: "Rename" })).toBeVisible();
      await expect(portfolios.item("Main").getByRole("button", { name: "Delete" })).toHaveCount(0);
    });
  });

  test("SCRUM-87 TC-001: a holding saved after the page loaded stops the delete and asks", async ({ page, card, account, portfolios }) => {
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await portfolios.goto();
    await expect(portfolios.item("Binder")).toContainText("0 holdings");

    await test.step("1. Save a holding into Binder from elsewhere", async () => {
      await addHolding(binder, card);
    });
    await test.step('2. Choose "Delete" on Binder', async () => {
      await portfolios.delete("Binder");
      await expect(portfolios.confirmation).toContainText("Delete “Binder”? Its 1 holding will be deleted too.");
    });
    await test.step("3. Reload the page", async () => {
      await page.reload();
      await expect(portfolios.item("Binder")).toContainText("1 holding");
    });
  });

  test("SCRUM-87 TC-002: a holding added while confirming asks again with the new count", async ({ page, card, account, portfolios }) => {
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await addHolding(binder, card);
    await portfolios.goto();
    await portfolios.delete("Binder");
    await expect(portfolios.confirmation).toContainText("Its 1 holding will be deleted too.");

    await test.step("1. Save a second holding from elsewhere", async () => {
      await addHolding(binder, card);
    });
    await test.step('2. Choose "Delete portfolio"', async () => {
      await portfolios.confirmDelete.click();
      await expect(portfolios.confirmation).toContainText("Its 2 holdings will be deleted too.");
      await expect(portfolios.item("Binder")).toHaveCount(1);
    });
    await test.step('3. Choose "Delete portfolio" again', async () => {
      await portfolios.confirmDelete.click();
      await expect(portfolios.item("Binder")).toHaveCount(0);
      await page.reload();
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
  });

  test("SCRUM-87 TC-005: a confirmed delete goes through when fewer holdings remain", async ({ page, card, account, portfolios }) => {
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await addHolding(binder, card);
    await addHolding(binder, card);
    await portfolios.goto();

    await test.step('1. Choose "Delete"', async () => {
      await portfolios.delete("Binder");
      await expect(portfolios.confirmation).toContainText("Its 2 holdings will be deleted too.");
    });
    await test.step("2. Remove one holding from elsewhere", async () => {
      await removeOneHolding(binder);
    });
    await test.step('3. Choose "Delete portfolio"', async () => {
      await portfolios.confirmDelete.click();
      await expect(portfolios.item("Binder")).toHaveCount(0);
      await page.reload();
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
  });

  test("SCRUM-87 TC-007: an empty portfolio is removed without a confirmation", async ({ page, account, portfolios }) => {
    await addPortfolios(account.id, ["Binder"]);
    await portfolios.goto();

    await test.step('1. Choose "Delete"', async () => {
      await portfolios.delete("Binder");
      await expect(portfolios.item("Binder")).toHaveCount(0);
      await expect(portfolios.confirmation).toHaveCount(0);
      await page.reload();
      await expect(portfolios.item("Main")).toBeVisible();
      await expect(portfolios.item("Binder")).toHaveCount(0);
    });
  });
});
