import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test("SCRUM-23 TC-010: the page number is in the address and can be shared", async ({ browser }) => {
  const tag = uniqueTag();
  // Precondition: a test set with 30 cards.
  const seed = await seedSets(tag, [
    { slug: "s", name: `E2E ${tag} Shared`, releaseDate: "2099-09-01", cards: numberedCards("Shared card", 30) },
  ]);
  const address = `/sets/${seed.gameSlug}/${seed.codes.s}?page=2`;
  try {
    await test.step("1. Open page 2 of the set", async () => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await page.goto(address);
        await expect(new SetsPage(page).cardLinks).toHaveCount(6);
      } finally {
        await context.close();
      }
    });

    await test.step("2. Open the same address in a new browser context", async () => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await page.goto(address);
        await expect(page).toHaveURL(new RegExp(`\\?page=2$`));
        await expect(new SetsPage(page).cardLinks).toHaveCount(6);
      } finally {
        await context.close();
      }
    });
  } finally {
    await removeSets(seed);
  }
});
