import { expect, test } from "@playwright/test";
import { CHARIZARD, fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

// The search answers come from a fake /api/search; recent searches live in the browser.
test.describe("recent searches", () => {
  test("SCRUM-22 TC-003: an empty search box shows recent searches", async ({ page }) => {
    const search = new SearchPage(page);
    await fakeSearchApi(page, (q) => (q === "pikachu" ? [PIKACHU] : q === "charizard" ? [CHARIZARD] : []));
    await search.open("/");

    await test.step("1. Type a term in the search box and press Enter", async () => {
      await search.search("pikachu");
      await expect(search.results).toHaveCount(1);
      await expect(search.results.first()).toContainText("Pikachu");
    });

    await test.step("2. Clear the box, type another term and press Enter", async () => {
      await search.search("charizard");
      await expect(search.results).toHaveCount(1);
      await expect(search.results.first()).toContainText("Charizard");
    });

    await test.step("3. Clear the search box", async () => {
      await search.clearBox();
      await expect(search.recentItems).toHaveText(["charizard", "pikachu"]);
    });

    await test.step("4. Click \"pikachu\" in the list", async () => {
      await search.recentItems.filter({ hasText: "pikachu" }).getByRole("button").click();
      await expect(search.box).toHaveValue("pikachu");
      await expect(search.results).toHaveCount(1);
      await expect(search.results.first()).toContainText("Pikachu");
    });
  });

  test("SCRUM-22 TC-005: recent searches are still there after a reload", async ({ page }) => {
    const search = new SearchPage(page);
    await fakeSearchApi(page, (q) => (q === "pikachu" ? [PIKACHU] : []));
    await search.open("/");

    await test.step("1. Search and press Enter", async () => {
      await search.search("pikachu");
      await expect(search.results).toHaveCount(1);
    });

    await test.step("2. Reload the page", async () => {
      await page.reload();
      await search.waitUntilReady();
    });

    await test.step("3. Click into the empty search box", async () => {
      await search.box.click();
      await expect(search.box).toHaveValue("");
      await expect(search.recentItems).toHaveText(["pikachu"]);
    });
  });
});
