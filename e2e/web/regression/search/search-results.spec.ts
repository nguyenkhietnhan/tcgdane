import { expect, test } from "@playwright/test";
import { openMenu } from "../../helpers/menu";
import { CHARIZARD, fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { removeSeed, seedCards, seedConfigured, type SeededSet } from "../../helpers/catalog-seed";
import { SearchPage } from "../../pages/search.page";

// The search answers come from a fake /api/search, so these tests need no catalog,
// except TC-008, which uses real cards and skips without E2E_SUPABASE_SERVICE_ROLE_KEY.
test.describe("search results", () => {
  test("SCRUM-22 TC-001: typing shows matching cards with image, name, set, number and rarity", async ({ page }) => {
    const search = new SearchPage(page);
    await fakeSearchApi(page, (q) => (q === "pika" ? [PIKACHU, { ...CHARIZARD, id: 3, name: "Pikachu V" }] : []));

    await test.step("1. Open the home page", async () => {
      await search.open("/");
      await expect(search.box).toBeVisible();
    });

    await test.step("2. Click into the search box and type, without pressing Enter", async () => {
      await search.box.click();
      await search.type("pika");
      await expect(search.panel).toBeVisible();
    });

    await test.step("3. Wait briefly", async () => {
      await expect(search.results).toHaveCount(2);
    });

    await test.step("4. Look at the first row", async () => {
      const first = search.results.first();
      await expect(first.locator("img")).toBeVisible();
      await expect(first).toContainText("Pikachu");
      await expect(first).toContainText("Base Set");
      await expect(first).toContainText("#025");
      await expect(first).toContainText("Common");
    });
  });

  test("SCRUM-22 TC-004: no matches shows a tip and a link to browse sets", async ({ page }) => {
    const search = new SearchPage(page);
    await fakeSearchApi(page, () => []);
    await search.open("/");

    await test.step("1. Type a term that matches no card", async () => {
      await search.type("zzzzqx");
    });

    await test.step("2. Wait for the answer", async () => {
      await expect(search.noResultsTip).toBeVisible();
      await expect(search.results).toHaveCount(0);
    });

    await test.step("3. Read the panel", async () => {
      await expect(search.noResultsTip).toContainText("Try a shorter name or check the spelling.");
      await expect(search.browseSetsLink).toHaveAttribute("href", "/sets");
    });
  });

  test("SCRUM-22 TC-006: a signed-out visitor can search", async ({ page }) => {
    const search = new SearchPage(page);
    await fakeSearchApi(page, (q) => (q === "pikachu" ? [PIKACHU] : []));

    await test.step("1. Open the home page", async () => {
      await search.open("/");
      await openMenu(page.getByRole("button", { name: "Account" }));
      await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
      await expect(search.box).toBeVisible();
    });

    await test.step("2. Type a term and press Enter", async () => {
      await search.search("pikachu");
      await expect(search.results).toHaveCount(1);
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    await test.step("3. Clear the box", async () => {
      await search.clearBox();
      await expect(search.recentItems).toHaveText(["pikachu"]);
    });
  });

  test("SCRUM-22 TC-008: search matches part of a name, name plus number, case and accents", async ({ page }) => {
    test.skip(!seedConfigured, "needs the local Supabase service role key (E2E_SUPABASE_SERVICE_ROLE_KEY)");
    const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.replace(/[^a-z]/g, "q");
    const search = new SearchPage(page);
    let seeded: SeededSet | undefined;

    try {
      seeded = await seedCards(tag, [
        { name: `Zapmouse${tag}`, number: "025", rarity: "Common" },
        { name: `Zapmouse${tag} V`, number: "044", rarity: "Rare" },
        { name: `P\u00f3kemon${tag} Breeder`, number: "130" },
      ]);
      await search.open("/");

      await test.step("1. Search a part of a name", async () => {
        await search.type(`zapmouse${tag.slice(0, 4)}`);
        await expect(search.results).toHaveCount(2);
      });

      await test.step("2. Search in different case", async () => {
        await search.type(`ZAPMOUSE${tag.toUpperCase()}`);
        await expect(search.results).toHaveCount(2);
      });

      await test.step("3. Search name plus number", async () => {
        await search.type(`zapmouse${tag} 025`);
        await expect(search.results).toHaveCount(1);
        await expect(search.results.first()).toContainText("#025");
      });

      await test.step("4. Search without the accent", async () => {
        await search.type(`pokemon${tag}`);
        await expect(search.results).toHaveCount(1);
        await expect(search.results.first()).toContainText(`P\u00f3kemon${tag} Breeder`);
      });
    } finally {
      if (seeded) await removeSeed(seeded);
    }
  });

  test("SCRUM-22 TC-010: a failed search shows an error with retry", async ({ page }) => {
    const search = new SearchPage(page);
    let failing = true;
    const sent = await fakeSearchApi(page, () => (failing ? "fail" : [PIKACHU]));
    await search.open("/");

    await test.step("1. Type a term while the search fails", async () => {
      await search.search("pikachu");
      await expect(search.panel.getByRole("alert")).toContainText("Search is not available right now.");
      await expect(search.retryButton).toBeVisible();
    });

    await test.step("2. Clear the box", async () => {
      await search.clearBox();
      await expect(search.recentItems).toHaveText(["pikachu"]);
    });

    await test.step("3. Type the term again, stop failing the request and click retry", async () => {
      await search.type("pikachu");
      await expect.poll(() => sent.length).toBe(2);
      await expect(search.retryButton).toBeVisible();
      failing = false;
      await search.retryButton.click();
      await expect(search.results).toHaveCount(1);
    });
  });
});
