import { expect, test } from "@playwright/test";
import { removeSets, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

test("SCRUM-24 TC-008: a card with no variants says so", async ({ page }) => {
  const tag = uniqueTag();
  const card = new CardPage(page);
  const name = `E2E Plain ${tag}`;
  // Precondition: a card with no variants.
  const seed = await seedSets(tag, [
    { slug: "n", name: `E2E ${tag} None`, releaseDate: "2099-03-07", cards: [{ name, number: "8" }] },
  ]);
  try {
    await test.step("1. Open the card page", async () => {
      await card.open(seed.ids[name]);
      await expect(card.name).toHaveText(name);
    });

    await test.step("2. Look at the variants area", async () => {
      await expect(card.main.getByText("This card has no variants.")).toBeVisible();
      await expect(card.variants).toHaveCount(0);
    });
  } finally {
    await removeSets(seed);
  }
});
