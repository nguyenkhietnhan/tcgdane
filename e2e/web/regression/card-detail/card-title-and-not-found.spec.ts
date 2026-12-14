import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

// TC-002 also needs a reachable catalog: the page reads the database before it can answer "not found".
test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("card page title and not found", () => {
  test("SCRUM-54 TC-001: the tab title and the page content show the same card", async ({ page }) => {
    const tag = uniqueTag();
    const card = new CardPage(page);
    const name = `E2E Card ${tag}`;
    const setName = `E2E ${tag} Title`;
    // Precondition: a card exists in the catalog with a known id, name and set name.
    const seed = await seedSets(tag, [
      { slug: "t", name: setName, releaseDate: "2099-04-01", cards: [{ name, number: "54", variants: [{ finish: "Normal" }] }] },
    ]);
    try {
      await test.step("1. Open the card page as a signed-out visitor", async () => {
        await card.open(seed.ids[name]);
        await expect(card.name).toHaveText(name);
      });

      await test.step("2. Read the browser tab title", async () => {
        await expect(page).toHaveTitle(`${name} · ${setName} | TCG Dane`);
        await expect(card.setLink).toHaveText(setName);
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-54 TC-002: an unknown card id shows not found", async ({ page }) => {
    const card = new CardPage(page);
    // Precondition: no card has id 999999999 (the address is valid but nothing matches).
    await test.step("1. Open the card page for an unknown id", async () => {
      await card.open(999999999);
      await expect(card.notFoundHeading).toBeVisible();
    });
  });
});
