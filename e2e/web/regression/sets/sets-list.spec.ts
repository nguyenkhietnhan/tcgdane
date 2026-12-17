import { expect, test } from "@playwright/test";
import { numberedCards, removeSets, seedConfigured, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { SetsPage } from "../../pages/sets.page";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("sets list", () => {
  test("SCRUM-23 TC-001: the Sets page lists sets newest release first", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: three test sets with release dates in 2099.
    const seed = await seedSets(tag, [
      { slug: "a", name: `E2E ${tag} Set A`, releaseDate: "2099-01-01" },
      { slug: "b", name: `E2E ${tag} Set B`, releaseDate: "2099-02-01" },
      { slug: "c", name: `E2E ${tag} Set C`, releaseDate: "2099-03-01" },
    ]);
    try {
      await test.step("1. Open the Sets page", async () => {
        await sets.openSets();
        await expect(page.getByRole("heading", { name: "Sets", level: 1 })).toBeVisible();
      });

      await test.step("2. Read the order of the three test sets", async () => {
        const mine = (await sets.setNames()).filter((text) => text.includes(`E2E ${tag}`));
        expect(mine).toHaveLength(3);
        expect(mine[0]).toContain("Set C");
        expect(mine[1]).toContain("Set B");
        expect(mine[2]).toContain("Set A");
      });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-23 TC-004: the Sets page shows 24 sets per page with page controls", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: more than 24 sets exist (26 test sets, dated 2000 so they sit after newer ones).
    const seed = await seedSets(
      tag,
      Array.from({ length: 26 }, (_, index) => ({
        slug: String(index + 1).padStart(2, "0"),
        name: `E2E Many ${tag} ${String(index + 1).padStart(2, "0")}`,
        releaseDate: "2000-01-01",
      })),
    );
    try {
      // Other tests add sets at the same time, which can push one of these from page 1 to page 2
      // between the two reads. Both pages are then read again; the check itself is unchanged.
      await expect(async () => {
        let firstPage: string[] = [];
        await test.step("1. Open the Sets page", async () => {
          await sets.openSets();
          await expect(sets.setLinks).toHaveCount(24);
          firstPage = await sets.setNames();
        });

        await test.step("2. Select the next-page control", async () => {
          await sets.nextLink.click();
          await expect(page).toHaveURL(/\/sets\?page=2$/);
          await expect(sets.pageText).toContainText("Page 2 of");
          await expect(sets.previousLink).toBeVisible();
          const secondPage = await sets.setNames();
          expect(secondPage.length).toBeGreaterThan(0);
          for (const text of secondPage) expect(firstPage).not.toContain(text);
        });
      }).toPass({ timeout: 20_000 });
    } finally {
      await removeSets(seed);
    }
  });

  test("SCRUM-23 TC-005: a guest browses sets and cards with no sign-in prompt", async ({ page }) => {
    const tag = uniqueTag();
    const sets = new SetsPage(page);
    // Precondition: not signed in (a fresh browser context), and a test set with cards.
    const seed = await seedSets(tag, [
      { slug: "g", name: `E2E ${tag} Guest Set`, releaseDate: "2099-07-01", cards: numberedCards("Guest card", 2) },
    ]);
    try {
      await test.step("1. Open the Sets page", async () => {
        await sets.openSets();
        await expect(page.getByRole("heading", { name: "Sets", level: 1 })).toBeVisible();
        await expect(page.getByRole("heading", { name: "Sign in to continue" })).toHaveCount(0);
      });

      await test.step("2. Open a set", async () => {
        await sets.main.getByRole("link", { name: `E2E ${tag} Guest Set` }).click();
        await expect(page).toHaveURL(new RegExp(`/sets/${seed.gameSlug}/e2e-${tag}-g$`));
        await expect(sets.cardLinks).toHaveCount(2);
        await expect(page.getByRole("heading", { name: "Sign in to continue" })).toHaveCount(0);
      });
    } finally {
      await removeSets(seed);
    }
  });
});
