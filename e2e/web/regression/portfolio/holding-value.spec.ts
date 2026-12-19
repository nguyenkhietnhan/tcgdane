import { expect, test } from "../../fixtures/holding";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { holdCard, mainPortfolioId } from "../../helpers/holding-seed";
import { costOf, priced } from "../../helpers/holding-values";

const covers = /Gain\/loss covers/;

test.describe("Portfolio value and gain/loss", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-34 TC-001: a holding shows value and gain", async ({ cards, form, holdings, main }) => {
    void form; // Signs the collector in.
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId, { quantity: 2, ...costOf(10) });
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.items).toContainText("Value: $24.68");
      await expect(holdings.items).toContainText("Gain/loss: +$4.68 (+23.40%)");
    });
  });

  test("SCRUM-34 TC-002: a holding shows a loss", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(8)]);
    await holdCard(main, card.cardId, costOf(10));
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.items).toContainText("Gain/loss: −$2.00 (−20.00%)");
    });
  });

  test("SCRUM-34 TC-003: the portfolio total and gain/loss are the sums", async ({ cards, form, holdings, main }) => {
    void form;
    const first = await cards([priced(12.34)]);
    const second = await cards([priced(8)]);
    await holdCard(main, first.cardId, { quantity: 2, ...costOf(10) });
    await holdCard(main, second.cardId, costOf(10));
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.total).toHaveText("Total value: $32.68");
      await expect(holdings.gain).toHaveText("Total gain/loss: +$2.68 (+8.93%)");
      await expect(holdings.main.getByText(covers)).toHaveCount(0);
    });
  });

  test("SCRUM-34 TC-004: no gain/loss without a cost", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId);
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.items).toContainText("Value: $12.34");
      await expect(holdings.items).not.toContainText("Gain/loss");
    });
  });

  test("SCRUM-34 TC-005: no value or gain/loss without a price", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([{ finish: "Normal" }]);
    await holdCard(main, card.cardId, costOf(10));
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.items).toContainText("Value: —");
      await expect(holdings.items).not.toContainText("Gain/loss");
      await expect(holdings.total).toHaveText("Total value: $0.00");
      await expect(holdings.gain).toHaveCount(0);
    });
  });

  test("SCRUM-34 TC-006: the gain/loss covers only holdings with a cost and a price", async ({
    cards,
    form,
    holdings,
    main,
  }) => {
    void form;
    const complete = await cards([priced(12.34)]);
    const noCost = await cards([priced(5)]);
    const noPrice = await cards([{ finish: "Normal" }]);
    await holdCard(main, complete.cardId, costOf(10));
    await holdCard(main, noCost.cardId);
    await holdCard(main, noPrice.cardId, costOf(10));
    await test.step("1. Open the portfolio page", async () => {
      await holdings.open(main);
      await expect(holdings.total).toHaveText("Total value: $17.34");
      await expect(holdings.gain).toHaveText("Total gain/loss: +$2.34 (+23.40%)");
      await expect(holdings.main.getByText(covers)).toHaveText(
        "Gain/loss covers 1 of 3 holdings. The others have no cost or no price.",
      );
    });
  });

  test("SCRUM-34 TC-007: another collector sees no values", async ({ cards, form, holdings, main }) => {
    void form;
    const card = await cards([priced(12.34)]);
    const other = await createVerifiedAccount("value-other");
    try {
      const theirs = await mainPortfolioId(other.id);
      await holdCard(main, card.cardId, costOf(10));
      await holdCard(theirs, card.cardId, costOf(10));
      await test.step("1. As the first, open the second's portfolio address", async () => {
        await holdings.open(theirs);
        await expect(holdings.notFound).toBeVisible();
        await expect(holdings.total).toHaveCount(0);
        await expect(holdings.gain).toHaveCount(0);
      });
    } finally {
      await deleteAccount(other);
    }
  });

  test("SCRUM-34 TC-010: editing and removing update values and gain/loss", async ({
    cards,
    form,
    holdings,
    main,
  }) => {
    void form;
    const card = await cards([priced(10)]);
    await holdCard(main, card.cardId, costOf(8));
    await holdings.open(main);
    await test.step("1. Edit the holding and save", async () => {
      await holdings.edit();
      await holdings.quantity.fill("3");
      await holdings.save.click();
      await expect(holdings.items).toContainText("Value: $30.00");
      await expect(holdings.items).toContainText("Gain/loss: +$6.00 (+25.00%)");
      await expect(holdings.total).toHaveText("Total value: $30.00");
      await expect(holdings.gain).toHaveText("Total gain/loss: +$6.00 (+25.00%)");
    });
    await test.step("2. Remove the holding and confirm", async () => {
      await holdings.remove();
      await holdings.confirmRemove.click();
      await expect(holdings.main.getByText("Nothing is in this portfolio yet. Open a card to add it.")).toBeVisible();
      await expect(holdings.total).toHaveCount(0);
      await expect(holdings.gain).toHaveCount(0);
    });
  });
});
