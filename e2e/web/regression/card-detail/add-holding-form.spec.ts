import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { daysAgo, localDay } from "../../helpers/dates";
import { addPortfolios, removePortfolio } from "../../helpers/portfolio-seed";
import { signInAs } from "../../helpers/sign-in";
import { AddHoldingForm } from "../../pages/add-holding.page";
import { SignInPage } from "../../pages/sign-in.page";

const QUANTITY = "Enter a whole number from 1 to 100,000.";
const COST_USD = "Enter an amount from 0 to 1,000,000 with at most 2 decimals, without commas.";
const COST_VND = "Enter a whole number of dong from 0 to 25,000,000,000, without commas.";
const DATE = "Enter a date from 1 January 1996 to today.";

test.describe("Add holding form", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-31 TC-001: the add form offers the choices and defaults", async ({ cards, form }) => {
    const card = await cards([{ finish: "Normal" }, { finish: "Reverse" }]);
    await test.step("1. Open the card page", async () => {
      await form.open(card.cardId);
      await expect(form.region).toBeVisible();
    });
    await test.step("2. Read the fields", async () => {
      await expect(form.portfolio.locator("option:checked")).toHaveText("Main");
      await expect(form.variant.locator("option:checked")).toHaveText("Normal · en");
      await expect(form.condition).toHaveValue("NM");
      await expect(form.condition.locator("option")).toHaveText(["NM", "LP", "MP", "HP", "DMG"]);
      await expect(form.quantity).toHaveValue("1");
      await expect(form.date).toHaveValue(localDay());
      await expect(form.cost).toHaveValue("");
      await expect(form.currency).toHaveValue("USD");
    });
  });

  test("SCRUM-31 TC-005: a signed-out visitor is asked to sign in and comes back to the card", async ({
    page,
    cards,
    account,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    const form = new AddHoldingForm(page);
    await test.step("1. Open the card page", async () => {
      await page.goto(`/cards/${card.cardId}`);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(card.name);
      await expect(page.getByRole("main").getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
      await expect(form.region).toHaveCount(0);
    });
    await test.step("2. Choose Sign in and sign in", async () => {
      await page.getByRole("main").getByRole("link", { name: "Sign in" }).click();
      await new SignInPage(page).fillAndSubmit(account.email, account.password);
      await page.waitForURL(new RegExp(`/cards/${card.cardId}$`));
      await expect(form.region).toBeVisible();
    });
  });

  test("SCRUM-31 TC-012: a graded variant asks for no condition", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }, { finish: "Reverse" }], ["Reverse"]);
    await test.step("1. Open the card page and choose the graded variant", async () => {
      await form.open(card.cardId);
      await expect(form.condition).toBeVisible();
      await form.variant.selectOption({ label: "Reverse · en · PSA 10" });
      await expect(form.condition).toHaveCount(0);
    });
    await test.step("2. Save", async () => {
      await form.add();
      await expect(form.status).toContainText("Added 1 to Main.");
      await holdings.open(main);
      await expect(holdings.items).toHaveCount(1);
      await expect(holdings.items).not.toContainText("Condition:");
    });
  });

  test("SCRUM-31 TC-013: an invalid quantity is refused and the input kept", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await form.open(card.cardId);
    await test.step("1. Save quantity 0 with a cost", async () => {
      await form.add({ quantity: "0", cost: "5" });
      await expect(form.alerts).toHaveText(QUANTITY);
      await expect(form.quantity).toHaveValue("0");
      await expect(form.cost).toHaveValue("5");
    });
    await test.step("2. Repeat with 1.5 and 100001", async () => {
      for (const quantity of ["1.5", "100001"]) {
        await form.add({ quantity });
        await expect(form.submit).toBeEnabled();
        await expect(form.alerts).toHaveText(QUANTITY);
        await expect(form.quantity).toHaveValue(quantity);
        await expect(form.cost).toHaveValue("5");
      }
    });
    await holdings.open(main);
    await expect(holdings.heading).toHaveText("Main");
    await expect(holdings.items).toHaveCount(0);
  });

  test("SCRUM-31 TC-014: an invalid cost is refused and the input kept", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await form.open(card.cardId);
    await test.step("1. Save with a bad cost", async () => {
      for (const [cost, currency, message] of [
        ["-1", "USD", COST_USD],
        ["1.005", "USD", COST_USD],
        ["1000001", "USD", COST_USD],
        ["10.5", "VND", COST_VND],
      ]) {
        await form.add({ cost, currency });
        await expect(form.submit).toBeEnabled();
        await expect(form.alerts).toHaveText(message);
        await expect(form.cost).toHaveValue(cost);
        await expect(form.currency).toHaveValue(currency);
      }
    });
    await holdings.open(main);
    await expect(holdings.heading).toHaveText("Main");
    await expect(holdings.items).toHaveCount(0);
  });

  test("SCRUM-31 TC-015: an invalid purchase date is refused", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await form.open(card.cardId);
    await test.step("1. Save with a bad date", async () => {
      // Two days ahead is after today in every time zone.
      for (const date of [daysAgo(-2), "1995-12-31", ""]) {
        await form.add({ date });
        await expect(form.submit).toBeEnabled();
        await expect(form.alerts).toHaveText(DATE);
        await expect(form.date).toHaveValue(date);
      }
    });
    await holdings.open(main);
    await expect(holdings.heading).toHaveText("Main");
    await expect(holdings.items).toHaveCount(0);
  });

  test("SCRUM-31 TC-025: a portfolio deleted elsewhere is reported", async ({ cards, account, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await test.step("1. Open the card page and select Binder", async () => {
      await form.open(card.cardId);
      await form.portfolio.selectOption({ label: "Binder" });
    });
    await test.step("2. Delete Binder elsewhere, then save", async () => {
      await removePortfolio(binder);
      await form.add();
      await expect(form.alerts).toHaveText("That portfolio no longer exists.");
      await holdings.open(main);
      await expect(holdings.heading).toHaveText("Main");
      await expect(holdings.items).toHaveCount(0);
    });
  });

  test("SCRUM-31 TC-027: a card with no variants has no add form", async ({ page, cards, account }) => {
    const card = await cards([]);
    await signInAs(page, account);
    await test.step("1. Open the card page", async () => {
      await page.goto(`/cards/${card.cardId}`);
      await expect(page.getByRole("main").getByText("This card has no variants.")).toBeVisible();
      await expect(new AddHoldingForm(page).region).toHaveCount(0);
    });
  });
});
