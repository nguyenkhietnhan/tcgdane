import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-24 TC-007: a sealed product id gives a not-found page", async ({ page }) => {
  const tag = uniqueTag();
  const card = new CardPage(page);
  const box = `E2E Booster Box ${tag}`;
  // Precondition: a sealed product exists.
  const seed = await seedSets(tag, [
    { slug: "s", name: `E2E ${tag} Sealed`, releaseDate: "2099-03-06", cards: [{ name: box, number: null, type: "sealed" }] },
  ]);
  try {
    await test.step("1. Open the card page with the sealed product's id", async () => {
      await card.open(seed.ids[box]);
      await expect(card.notFoundHeading).toBeVisible();
      await expect(page.getByText(box)).toHaveCount(0);
    });
  } finally {
    await removeSets(seed);
  }
});
