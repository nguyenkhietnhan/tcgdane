import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("card page", () => {
  test("SCRUM-24 TC-001: the card page shows image, name, set, number, rarity and all variants", async ({ page }) => {
    const tag = uniqueTag();
    const card = new CardPage(page);
    const name = `E2E Card ${tag}`;
    const setName = `E2E ${tag} Detail`;
    // Precondition: a card with image, number, rarity and three variants.
    const seed = await seedSets(tag, [
      {
        slug: "d",
        name: setName,
        releaseDate: "2099-03-01",
        cards: [
          {
            name,
            number: "25",
            rarity: "Rare Holo",
            imageUrl: "https://example.com/card.png",
            variants: [{ finish: "Normal" }, { finish: "Holofoil" }, { finish: "Reverse Holofoil" }],
          },
        ],
      },
    ]);
    try {
      await test.step("1. Open the card page", async () => {
        await card.open(seed.ids[name]);
        await expect(card.name).toHaveText(name);
      });

      await test.step("2. Look at the card details", async () => {
        await expect(card.image).toHaveAttribute("src", "https://example.com/card.png");
        await expect(card.setLink).toHaveText(setName);
        await expect(card.main).toContainText("Number");
        await expect(card.main).toContainText("25");
        await expect(card.main).toContainText("Rarity");
        await expect(card.main).toContainText("Rare Holo");
      });

      await test.step("3. Look at the variants", async () => {
        await expect(card.variants).toHaveText(["Holofoil · en", "Normal · en", "Reverse Holofoil · en"]);
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-24 TC-002: the set name on the card page opens the set page", async ({ page }) => {
    const tag = uniqueTag();
    const card = new CardPage(page);
    const name = `E2E Card ${tag}`;
    const setName = `E2E ${tag} Link`;
    // Precondition: a card that belongs to a set.
    const seed = await seedSets(tag, [
      { slug: "l", name: setName, releaseDate: "2099-03-02", cards: [{ name, number: "1", variants: [{ finish: "Normal" }] }] },
    ]);
    try {
      await test.step("1. Open the card page", async () => {
        await card.open(seed.ids[name]);
        await expect(card.name).toHaveText(name);
      });

      await test.step("2. Select the set name", async () => {
        await card.setLink.click();
        await expect(page).toHaveURL(new RegExp(`/sets/${seed.gameSlug}/${seed.codes.l}$`));
        await expect(page.getByRole("heading", { name: setName, level: 1 })).toBeVisible();
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-24 TC-003: a signed-out visitor sees the full card page", async ({ page }) => {
    const tag = uniqueTag();
    const card = new CardPage(page);
    const name = `E2E Card ${tag}`;
    // Precondition: not signed in (a fresh browser) and an imported card exists.
    const seed = await seedSets(tag, [
      { slug: "g", name: `E2E ${tag} Guest`, releaseDate: "2099-03-03", cards: [{ name, number: "3", variants: [{ finish: "Normal" }] }] },
    ]);
    try {
      await test.step("1. Open the card page", async () => {
        await card.open(seed.ids[name]);
        await expect(page).toHaveURL(new RegExp(`/cards/${seed.ids[name]}$`));
        await expect(card.name).toHaveText(name);
      });

      await test.step("2. Look at the page", async () => {
        await expect(card.variants).toHaveText(["Normal · en"]);
        await expect(card.pricesHeading).toBeVisible();
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-24 TC-004: the Prices section shows the placeholder and no figures", async ({ page }) => {
    const tag = uniqueTag();
    const card = new CardPage(page);
    const name = `E2E Card ${tag}`;
    // Precondition: an imported card.
    const seed = await seedSets(tag, [
      { slug: "p", name: `E2E ${tag} Prices`, releaseDate: "2099-03-04", cards: [{ name, number: "4", variants: [{ finish: "Normal" }] }] },
    ]);
    try {
      await test.step("1. Open the card page", async () => {
        await card.open(seed.ids[name]);
        await expect(card.name).toHaveText(name);
      });

      await test.step("2. Find the Prices section", async () => {
        await expect(card.pricesHeading).toBeVisible();
      });

      await test.step("3. Read its text", async () => {
        await expect(card.pricesSection.getByText("Prices coming soon")).toBeVisible();
        await expect(card.pricesSection).not.toContainText("$");
        await expect(card.pricesSection).not.toContainText("USD");
        await expect(card.pricesSection).not.toContainText("VND");
        await expect(card.pricesSection).not.toContainText(/\d/);
      });
    } finally {
      await removeSets(seed);
    }
  });
});
