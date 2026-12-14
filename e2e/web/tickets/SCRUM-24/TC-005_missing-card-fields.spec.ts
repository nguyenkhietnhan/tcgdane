import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-24 TC-005: a missing image, number and rarity do not break the page", async ({ page }) => {
  const tag = uniqueTag();
  const card = new CardPage(page);
  const name = `E2E Bare ${tag}`;
  // Precondition: a card with no image, number or rarity.
  const seed = await seedSets(tag, [
    {
      slug: "b",
      name: `E2E ${tag} Bare`,
      releaseDate: "2099-03-05",
      cards: [{ name, number: null, rarity: null, imageUrl: null, variants: [{ finish: "Normal" }] }],
    },
  ]);
  try {
    await test.step("1. Open the card page", async () => {
      await card.open(seed.ids[name]);
      await expect(card.name).toHaveText(name);
    });

    await test.step("2. Look at the image area", async () => {
      await expect(card.image).toHaveCount(1);
      await expect(card.image).toHaveAccessibleName("No image available");
    });

    await test.step("3. Look at number and rarity", async () => {
      // The case allows a missing field to be "omitted or shown as a dash"; this test accepts only omitted.
      await expect(card.main).not.toContainText("Number");
      await expect(card.main).not.toContainText("Rarity");
      await expect(card.main).not.toContainText("null");
      await expect(card.main).not.toContainText("undefined");
    });
  } finally {
    await removeSets(seed);
  }
});
