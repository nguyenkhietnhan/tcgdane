import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-009: sealed products are not listed on a set page", async ({ page }) => {
  const tag = uniqueTag();
  const sets = new SetsPage(page);
  const box = `E2E Booster Box ${tag}`;
  // Precondition: a test set with 2 cards and 1 sealed product.
  const seed = await seedSets(tag, [
    {
      slug: "s",
      name: `E2E ${tag} Sealed`,
      releaseDate: "2099-08-01",
      cards: [
        { name: "Real card one", number: "1" },
        { name: "Real card two", number: "2" },
        { name: box, number: null, type: "sealed" },
      ],
    },
  ]);
  try {
    await test.step("1. Open the set page", async () => {
      await sets.openSet(seed.gameSlug, seed.codes.s);
      await expect(page.getByRole("heading", { name: `E2E ${tag} Sealed`, level: 1 })).toBeVisible();
    });

    await test.step("2. Count and read the items", async () => {
      await expect(sets.cardLinks).toHaveCount(2);
      await expect(sets.main.getByText(box)).toHaveCount(0);
    });
  } finally {
    await removeSets(seed);
  }
});
