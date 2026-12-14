import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-015: fewer than 2 characters runs no search", async ({ page }) => {
  const search = new SearchPage(page);
  const sent = await fakeSearchApi(page, (q) => (q === "pi" ? [PIKACHU] : []));
  await search.open("/");
  await search.search("pikachu");
  await search.clearBox();
  const sentBefore = sent.length;

  await test.step("1. Type one character", async () => {
    await search.type("p");
    await expect(search.results).toHaveCount(0);
  });

  await test.step("2. Look at the panel", async () => {
    await expect(search.recentItems).toHaveText(["pikachu"]);
    expect(sent.length).toBe(sentBefore);
  });

  await test.step("3. Type a second character", async () => {
    await search.type("pi");
    await expect(search.results).toHaveCount(1);
  });
});
