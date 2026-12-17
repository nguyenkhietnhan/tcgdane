import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { CardPage } from "../../pages/card.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-28 TC-015: no priced variant means no chart", async ({ page }) => {
  const tag = uniqueTag();
  const card = new CardPage(page);
  const unpriced = `E2E Unpriced ${tag}`;
  const bare = `E2E Bare ${tag}`;
  // Precondition: a card whose variant has no price, and a card with no variants.
  const seed = await seedSets(tag, [
    {
      slug: "n",
      name: `E2E ${tag} No price`,
      releaseDate: "2000-01-01",
      cards: [
        { name: unpriced, number: "1", variants: [{ finish: "Normal", checks: [{ date: daysAgo(0) }] }] },
        { name: bare, number: "2" },
      ],
    },
  ]);
  try {
    await test.step("1. Open each card page", async () => {
      for (const name of [unpriced, bare]) {
        await card.open(seed.ids[name]);
        await expect(card.name).toHaveText(name);
        await expect(card.pricesSection).toBeVisible();
        await expect(card.chart).toHaveCount(0);
        await expect(card.pricesSection.getByRole("radio")).toHaveCount(0);
        await expect(card.pricesSection.getByRole("combobox")).toHaveCount(0);
      }
    });
  } finally {
    await removeSets(seed);
  }
});
