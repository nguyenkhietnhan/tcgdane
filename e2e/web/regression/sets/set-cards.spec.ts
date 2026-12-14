import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("set page cards", () => {
  test("SCRUM-23 TC-002: a set page lists the set's cards", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a test set with 3 cards that have name, number, rarity and image.
    const seed = await seedSets(tag, [
      {
        slug: "s",
        name: `E2E ${tag} Card Set`,
        releaseDate: "2099-06-01",
        cards: [
          { name: "Alpha card", number: "1", rarity: "Common", imageUrl: "https://example.com/a.png" },
          { name: "Beta card", number: "2", rarity: "Rare", imageUrl: "https://example.com/b.png" },
          { name: "Gamma card", number: "3", rarity: "Epic", imageUrl: "https://example.com/c.png" },
        ],
      },
    ]);
    try {
      await test.step("1. Open the Sets page", async () => {
        await sets.openSets();
        await expect(sets.main.getByRole("link", { name: `E2E ${tag} Card Set` })).toBeVisible();
      });

      await test.step("2. Select the test set", async () => {
        await sets.main.getByRole("link", { name: `E2E ${tag} Card Set` }).click();
        await expect(page).toHaveURL(new RegExp(`/sets/${seed.gameSlug}/e2e-${tag}-s$`));
        await expect(page.getByRole("heading", { name: `E2E ${tag} Card Set`, level: 1 })).toBeVisible();
        await expect(sets.main.getByText("Released 2099-06-01")).toBeVisible();
      });

      await test.step("3. Read the card list", async () => {
        await expect(sets.cardLinks).toHaveCount(3);
        await expect(sets.cardLinks.nth(0)).toContainText("Alpha card");
        await expect(sets.cardLinks.nth(0)).toContainText("#1 · Common");
        await expect(sets.cardLinks.nth(1)).toContainText("Beta card");
        await expect(sets.cardLinks.nth(1)).toContainText("#2 · Rare");
        await expect(sets.cardLinks.nth(2)).toContainText("Gamma card");
        await expect(sets.cardLinks.nth(2)).toContainText("#3 · Epic");
        await expect(sets.cardLinks.nth(0).getByRole("img", { name: "Alpha card" })).toHaveAttribute(
          "src",
          "https://example.com/a.png",
        );
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-23 TC-003: a set page shows 24 cards per page with page controls", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a test set with 30 cards.
    const seed = await seedSets(tag, [
      { slug: "p", name: `E2E ${tag} Paged`, releaseDate: "2099-05-01", cards: numberedCards("Paged card", 30) },
    ]);
    const code = seed.codes.p;
    try {
      await test.step("1. Open the set page", async () => {
        await sets.openSet(seed.gameSlug, code);
        await expect(sets.cardLinks).toHaveCount(24);
      });

      await test.step("2. Look for page controls", async () => {
        await expect(sets.nextLink).toBeVisible();
        await expect(sets.previousLink).toHaveCount(0);
      });

      await test.step("3. Select the next-page control", async () => {
        await sets.nextLink.click();
        await expect(page).toHaveURL(new RegExp(`/sets/${seed.gameSlug}/${code}\\?page=2$`));
        await expect(sets.cardLinks).toHaveCount(6);
        await expect(sets.previousLink).toBeVisible();
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-23 TC-008: cards are in natural number order", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a test set with cards numbered 1, 2, 10 and 11, added out of order.
    const seed = await seedSets(tag, [
      {
        slug: "n",
        name: `E2E ${tag} Natural`,
        releaseDate: "2099-04-01",
        cards: [
          { name: "Card eleven", number: "11" },
          { name: "Card one", number: "1" },
          { name: "Card ten", number: "10" },
          { name: "Card two", number: "2" },
        ],
      },
    ]);
    try {
      await test.step("1. Open the set page", async () => {
        await sets.openSet(seed.gameSlug, seed.codes.n);
        await expect(sets.cardLinks).toHaveCount(4);
      });

      await test.step("2. Read the card numbers in order", async () => {
        await expect(sets.cardLinks).toHaveText([/Card one/, /Card two/, /Card ten/, /Card eleven/]);
      });
    } finally {
      await removeSets(seed);
    }
  });
});
