import { expect, test } from "@playwright/test";
import { removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("set address fallbacks", () => {
  test("SCRUM-52 TC-005: the old address /sets/<code> goes to /sets/pokemon/<code>", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: a Pokémon set exists (the game "pokemon" is part of the database).
    const seed = await seedSets(
      tag,
      [{ slug: "p", name: `E2E ${tag} Old Address`, releaseDate: "2000-01-01", cards: [{ name: "Old card", number: "1" }] }],
      { existingGameSlug: "pokemon" },
    );
    try {
      await test.step("1. Open the old address", async () => {
        await page.goto(`/sets/${seed.codes.p}`);
      });

      await test.step("2. Read the address and the page", async () => {
        await expect(page).toHaveURL(new RegExp(`/sets/pokemon/${seed.codes.p}$`));
        await expect(sets.setHeading(`E2E ${tag} Old Address`)).toBeVisible();
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-52 TC-006: an unknown game shows the not-found page", async ({ page }) => {
    const sets = new SetsPage(page);
    // Precondition: no game has the name used below.
    await test.step("1. Open a set address with that game", async () => {
      await page.goto(`/sets/no-such-game-${uniqueTag()}/sv1`);
      await expect(sets.notFoundHeading).toBeVisible();
    });
  });

  test("SCRUM-52 TC-007: a code that exists only in another game shows not-found in this game", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: game A has a set with a code that game B does not have.
    const a = await seedSets(tag, [{ slug: "only-a", name: `E2E ${tag} Only A`, releaseDate: "2099-07-01" }]);
    const b = await seedSets(tag, [{ slug: "only-b", name: `E2E ${tag} Only B`, releaseDate: "2099-07-02" }], {
      gameSuffix: "-b",
    });
    try {
      await test.step("1. Open game B's address with game A's code", async () => {
        await sets.openSet(b.gameSlug, a.codes["only-a"]);
        await expect(sets.notFoundHeading).toBeVisible();
      });

      await test.step("2. Open game A's address with the same code", async () => {
        await sets.openSet(a.gameSlug, a.codes["only-a"]);
        await expect(sets.setHeading(`E2E ${tag} Only A`)).toBeVisible();
      });
    } finally {
      await removeSets(a);
      await removeSets(b);
    }
  });
});
