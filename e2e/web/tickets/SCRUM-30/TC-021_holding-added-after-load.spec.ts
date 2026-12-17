import { accountConfigured } from "../../helpers/account";
import { addHolding, addPortfolios, removeSets, seedHeldCard } from "../../helpers/portfolio-seed";
import { expect, test as base } from "../../fixtures/portfolio";

// Set up before the account, so the account and its holding are removed before the card.
const test = base.extend<{ card: number }>({
  card: async ({}, use) => {
    const { seed, variantId } = await seedHeldCard();
    await use(variantId);
    await removeSets(seed);
  },
});

test.skip(!accountConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-30 TC-021: a holding added after the page loaded still asks first", async ({ page, card, account, portfolios }) => {
  const [binder] = await addPortfolios(account.id, ["Binder"]);
  await portfolios.goto();
  await expect(portfolios.item("Binder")).toContainText("0 holdings");

  await test.step("1. Add a prepared holding to Binder outside the page", async () => {
    await addHolding(binder, card);
  });
  await test.step('2. Choose "Delete" on Binder', async () => {
    await portfolios.delete("Binder");
    await expect(portfolios.confirmation).toContainText("Its 1 holding will be deleted too.");
    // The list is not reread while the confirmation is open, so reload to see what is stored.
    await page.reload();
    await expect(portfolios.item("Binder")).toContainText("1 holding");
  });
});
