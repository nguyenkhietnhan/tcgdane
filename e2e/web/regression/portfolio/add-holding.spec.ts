import { expect, test } from "../../fixtures/holding";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { daysAgo, localDay } from "../../helpers/dates";
import { mainPortfolioId, seedHolding } from "../../helpers/holding-seed";
import { addPortfolios } from "../../helpers/portfolio-seed";
import { SignInPage } from "../../pages/sign-in.page";

const priced = (usd: number) => ({ checks: [{ date: daysAgo(1) }], price: { date: daysAgo(10), usd } });

test.describe("Holdings in a portfolio", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-31 TC-002: a holding without a cost is added as entered", async ({ page, cards, form, holdings }) => {
    const card = await cards([{ finish: "Normal" }]);
    await test.step("1. Open the card page", async () => {
      await form.open(card.cardId);
    });
    await test.step("2. Set quantity and save", async () => {
      await form.add({ quantity: "2" });
      await expect(form.status).toHaveText("Added 2 to Main. View portfolio");
      await expect(page).toHaveURL(new RegExp(`/cards/${card.cardId}$`));
      await expect(form.quantity).toHaveValue("1");
    });
    await test.step("3. Follow the link", async () => {
      await form.viewPortfolio.click();
      await expect(holdings.items).toHaveCount(1);
      await expect(holdings.items).toContainText("Quantity: 2");
      await expect(holdings.items).toContainText("Condition: NM");
      await expect(holdings.items).toContainText(`Bought: ${localDay()}`);
      await expect(holdings.items).toContainText("Cost per unit: —");
    });
  });

  test("SCRUM-31 TC-011: the portfolio page lists holdings and the total", async ({ page, cards, form, holdings }) => {
    const card = await cards([{ finish: "Normal", ...priced(12.34) }]);
    await test.step("1. Add the card", async () => {
      await form.open(card.cardId);
      await form.add({ quantity: "2" });
      await expect(form.status).toContainText("Added 2 to Main.");
    });
    await test.step("2. On the Portfolio page choose Main", async () => {
      await page.goto("/portfolio");
      await page.getByRole("main").getByRole("link", { name: "Main", exact: true }).click();
      await expect(holdings.heading).toHaveText("Main");
      await expect(holdings.items).toHaveCount(1);
      for (const text of [
        card.name,
        card.setName,
        "Normal · en",
        "Condition: NM",
        "Quantity: 2",
        `Bought: ${localDay()}`,
        "Cost per unit: —",
      ]) {
        await expect(holdings.items).toContainText(text);
      }
      await expect(holdings.total).toHaveText("Total value: $24.68");
    });
    await test.step("3. Add 1 more and reopen", async () => {
      await form.open(card.cardId);
      await form.add();
      await expect(form.status).toContainText("Added 1 to an existing holding in Main.");
      await form.viewPortfolio.click();
      await expect(holdings.total).toHaveText("Total value: $37.02");
    });
  });

  test("SCRUM-31 TC-007: another collector's portfolio is not found", async ({ cards, form, holdings, main }) => {
    void form; // Signs the collector in.
    const card = await cards([{ finish: "Normal" }]);
    const other = await createVerifiedAccount("holding-other");
    try {
      await seedHolding(main, card.cardId);
      await seedHolding(await mainPortfolioId(other.id), card.cardId);
      await test.step("1. As the second, open the first's portfolio address", async () => {
        await holdings.open(await mainPortfolioId(other.id));
        await expect(holdings.notFound).toBeVisible();
      });
      await test.step("2. Open an address that does not exist", async () => {
        await holdings.open("00000000-0000-0000-0000-000000000000");
        await expect(holdings.notFound).toBeVisible();
      });
    } finally {
      await deleteAccount(other);
    }
  });

  test("SCRUM-31 TC-008: a signed-out visitor of a portfolio signs in and returns to it", async ({
    page,
    cards,
    account,
    main,
    holdings,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    await seedHolding(main, card.cardId);
    await test.step("1. Open the portfolio address", async () => {
      await holdings.open(main);
      await expect(page.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
      await expect(holdings.items).toHaveCount(0);
      await expect(holdings.total).toHaveCount(0);
      await expect(holdings.main.getByText(card.name)).toHaveCount(0);
      await expect(holdings.main.getByRole("heading", { name: "Main" })).toHaveCount(0);
    });
    await test.step("2. Sign in", async () => {
      await holdings.main.getByRole("link", { name: "Sign in" }).click();
      await new SignInPage(page).fillAndSubmit(account.email, account.password);
      await page.waitForURL(new RegExp(`/portfolio/${main}$`));
      await expect(holdings.heading).toHaveText("Main");
      await expect(holdings.items).toContainText(card.name);
    });
  });

  test("SCRUM-31 TC-017: the same addition to two portfolios stays apart", async ({
    cards,
    account,
    form,
    holdings,
    main,
  }) => {
    const card = await cards([{ finish: "Normal" }]);
    const [binder] = await addPortfolios(account.id, ["Binder"]);
    await test.step("1. Add the card to Main, then to Binder", async () => {
      await form.open(card.cardId);
      await form.add();
      await expect(form.status).toContainText("Added 1 to Main.");
      await form.portfolio.selectOption({ label: "Binder" });
      await form.add();
      await expect(form.status).toHaveText("Added 1 to Binder. View portfolio");
      for (const id of [main, binder]) {
        await holdings.open(id);
        await expect(holdings.items).toHaveCount(1);
        await expect(holdings.items).toContainText("Quantity: 1");
      }
    });
  });

  test("SCRUM-31 TC-023: holdings without a price count as zero and are counted", async ({
    cards,
    form,
    holdings,
    main,
  }) => {
    const withPrice = await cards([{ finish: "Normal", ...priced(12.34) }]);
    const without = await cards([{ finish: "Normal" }]);
    for (const card of [withPrice, without]) {
      await form.open(card.cardId);
      await form.add();
      await expect(form.status).toContainText("Added 1 to Main.");
    }
    await test.step("1. Open the portfolio", async () => {
      await holdings.open(main);
      await expect(holdings.items).toHaveCount(2);
      await expect(holdings.total).toHaveText("Total value: $12.34");
      await expect(holdings.main.getByText("1 holding has no price and counts as zero.")).toBeVisible();
    });
  });

  test("SCRUM-31 TC-024: an empty portfolio shows an empty state", async ({ form, holdings, main }) => {
    void form; // Signs the collector in.
    await test.step("1. Open it", async () => {
      await holdings.open(main);
      await expect(holdings.main.getByText("Nothing is in this portfolio yet. Open a card to add it.")).toBeVisible();
      await expect(holdings.main.getByRole("link", { name: "Browse sets" })).toHaveAttribute("href", "/sets");
    });
  });

  test("SCRUM-31 TC-028: a merge past the quantity limit is refused", async ({ cards, form, holdings, main }) => {
    const card = await cards([{ finish: "Normal" }]);
    await form.open(card.cardId);
    await test.step("1. Add 100000", async () => {
      await form.add({ quantity: "100000" });
      await expect(form.status).toContainText("Added 100000 to Main.");
    });
    await test.step("2. Add the same again", async () => {
      await form.add({ quantity: "1" });
      await expect(form.alerts).toHaveText("One holding can have at most 100,000 copies.");
      await holdings.open(main);
      await expect(holdings.items).toHaveCount(1);
      await expect(holdings.items).toContainText("Quantity: 100000");
    });
  });

  test.describe("ahead of UTC", () => {
    test.use({ timezoneId: "Pacific/Kiritimati" });

    test("SCRUM-31 TC-033: a collector ahead of UTC can save their today", async ({
      page,
      cards,
      form,
      holdings,
      main,
    }) => {
      const card = await cards([{ finish: "Normal" }]);
      // From 10:00 UTC, Kiritimati (UTC+14) is really on the next day, so the server is tested too.
      // Before that, the browser is set to yesterday noon UTC: their date still differs from the UTC
      // date there, which tests the form's default (the server rightly refuses a day not begun anywhere).
      const ahead = new Date().getUTCHours() >= 10;
      if (!ahead) await page.clock.setFixedTime(new Date(`${daysAgo(1)}T12:00:00Z`));
      const theirDay = daysAgo(ahead ? -1 : 0);
      await test.step("1. Open the card page and save", async () => {
        await form.open(card.cardId);
        await expect(form.date).toHaveValue(theirDay);
        await form.add();
        await expect(form.status).toContainText("Added 1 to Main.");
        await holdings.open(main);
        await expect(holdings.items).toContainText(`Bought: ${theirDay}`);
      });
    });
  });
});
