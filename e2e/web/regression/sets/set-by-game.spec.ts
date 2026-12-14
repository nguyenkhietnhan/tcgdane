import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("set address names the game", () => {
  test("SCRUM-52 TC-001: the same set code in two games opens each game's own cards", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    const code = `e2e-${tag}-x1`;
    // Precondition: games A and B each hold a set with the same code and different cards.
    const a = await seedSets(tag, [
      { slug: "x", code, name: `E2E ${tag} Alpha Set`, releaseDate: "2099-03-01", cards: [{ name: "Alpha card", number: "1" }] },
    ]);
    const b = await seedSets(
      tag,
      [{ slug: "x", code, name: `E2E ${tag} Beta Set`, releaseDate: "2099-03-02", cards: [{ name: "Beta card", number: "1" }] }],
      { gameSuffix: "-b" },
    );
    try {
      await test.step("1. Open the set address of game A", async () => {
        await sets.openSet(a.gameSlug, code);
        await expect(sets.setHeading(`E2E ${tag} Alpha Set`)).toBeVisible();
      });

      await test.step("2. Read the heading and the cards of game A", async () => {
        await expect(sets.cardLinks).toHaveCount(1);
        await expect(sets.cardLinks.first()).toContainText("Alpha card");
        await expect(sets.main).not.toContainText("Beta card");
      });

      await test.step("3. Open the set address of game B", async () => {
        await sets.openSet(b.gameSlug, code);
        await expect(sets.setHeading(`E2E ${tag} Beta Set`)).toBeVisible();
      });

      await test.step("4. Read the heading and the cards of game B", async () => {
        await expect(sets.cardLinks).toHaveCount(1);
        await expect(sets.cardLinks.first()).toContainText("Beta card");
        await expect(sets.main).not.toContainText("Alpha card");
      });
    } finally {
      await removeSets(a);
      await removeSets(b);
    }
  });

  test("SCRUM-52 TC-002: a set link in the sets list carries the set's own game and code", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    const code = `e2e-${tag}-x1`;
    // Precondition: games A and B each hold a set with the same code and different names, both on the list.
    const a = await seedSets(tag, [{ slug: "x", code, name: `E2E ${tag} Alpha Set`, releaseDate: "2099-04-01" }]);
    const b = await seedSets(tag, [{ slug: "x", code, name: `E2E ${tag} Beta Set`, releaseDate: "2099-04-02" }], {
      gameSuffix: "-b",
    });
    try {
      await test.step("1. Open the sets list", async () => {
        await sets.openSets();
        await expect(sets.main.getByRole("link", { name: `E2E ${tag} Alpha Set` })).toBeVisible();
        await expect(sets.main.getByRole("link", { name: `E2E ${tag} Beta Set` })).toBeVisible();
      });

      await test.step("2. Select game B's set", async () => {
        await sets.main.getByRole("link", { name: `E2E ${tag} Beta Set` }).click();
        await expect(page).toHaveURL(new RegExp(`/sets/${b.gameSlug}/${code}$`));
      });

      await test.step("3. Read the heading", async () => {
        await expect(sets.setHeading(`E2E ${tag} Beta Set`)).toBeVisible();
      });
    } finally {
      await removeSets(a);
      await removeSets(b);
    }
  });

  test("SCRUM-52 TC-003: the set link on a card page opens the set of the card's own game", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    const card = new CardPage(page);
    const code = `e2e-${tag}-x1`;
    // Precondition: games A and B each hold a set with the same code; game B's set has a card.
    const a = await seedSets(tag, [{ slug: "x", code, name: `E2E ${tag} Alpha Set`, releaseDate: "2099-05-01" }]);
    const b = await seedSets(
      tag,
      [{ slug: "x", code, name: `E2E ${tag} Beta Set`, releaseDate: "2099-05-02", cards: [{ name: "Beta card", number: "1" }] }],
      { gameSuffix: "-b" },
    );
    try {
      await test.step("1. Open the card page of game B's card", async () => {
        await card.open(b.ids["Beta card"]);
        await expect(card.name).toHaveText("Beta card");
      });

      await test.step("2. Select the set name link", async () => {
        await card.setLink.click();
        await expect(page).toHaveURL(new RegExp(`/sets/${b.gameSlug}/${code}$`));
      });

      await test.step("3. Read the heading and the cards", async () => {
        await expect(sets.setHeading(`E2E ${tag} Beta Set`)).toBeVisible();
        await expect(sets.cardLinks).toHaveCount(1);
        await expect(sets.cardLinks.first()).toContainText("Beta card");
      });
    } finally {
      await removeSets(a);
      await removeSets(b);
    }
  });

  test("SCRUM-52 TC-004: the page controls keep the game in the address", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a set with 30 cards, so it has 2 pages.
    const seed = await seedSets(tag, [
      { slug: "p", name: `E2E ${tag} Paged Set`, releaseDate: "2099-06-05", cards: numberedCards("Paged card", 30) },
    ]);
    const base = `/sets/${seed.gameSlug}/${seed.codes.p}`;
    try {
      await test.step("1. Open the set page", async () => {
        await sets.openSet(seed.gameSlug, seed.codes.p);
        await expect(sets.pageText).toHaveText("Page 1 of 2");
      });

      await test.step("2. Select the next page control", async () => {
        await sets.nextLink.click();
        await expect(page).toHaveURL(new RegExp(`${base}\\?page=2$`));
        await expect(sets.pageText).toHaveText("Page 2 of 2");
      });

      await test.step("3. Select the previous page control", async () => {
        await sets.previousLink.click();
        await expect(page).toHaveURL(new RegExp(`${base}$`));
        await expect(sets.pageText).toHaveText("Page 1 of 2");
      });
    } finally {
      await removeSets(seed);
    }
  });
});
