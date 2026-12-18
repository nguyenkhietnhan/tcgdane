/**
 * A signed-in collector with the add form and the portfolio page. Seeded cards are removed after the
 * account, because a held variant cannot be deleted.
 */
import { test as base } from "@playwright/test";
import { createVerifiedAccount, deleteAccount, type TestAccount } from "../helpers/account";
import { removeSets, type SeedVariant } from "../helpers/browse-seed";
import { mainPortfolioId, seedCard, type HoldingCard } from "../helpers/holding-seed";
import { signInAs } from "../helpers/sign-in";
import { AddHoldingForm } from "../pages/add-holding.page";
import { HoldingsPage } from "../pages/holdings.page";

type Cards = (variants: SeedVariant[], graded?: string[]) => Promise<HoldingCard>;

export const test = base.extend<{
  cards: Cards;
  account: TestAccount;
  main: string;
  form: AddHoldingForm;
  holdings: HoldingsPage;
}>({
  cards: async ({}, use) => {
    const made: HoldingCard[] = [];
    await use(async (variants, graded) => {
      const card = await seedCard(variants, graded);
      made.push(card);
      return card;
    });
    for (const card of made) await removeSets(card.seed);
  },
  account: async ({ cards }, use) => {
    void cards; // Listed so that the account is removed first.
    const account = await createVerifiedAccount("holding");
    await use(account);
    await deleteAccount(account);
  },
  main: async ({ account }, use) => {
    await use(await mainPortfolioId(account.id));
  },
  form: async ({ page, account }, use) => {
    await signInAs(page, account);
    await use(new AddHoldingForm(page));
  },
  holdings: async ({ page }, use) => {
    await use(new HoldingsPage(page));
  },
});

export { expect } from "@playwright/test";
