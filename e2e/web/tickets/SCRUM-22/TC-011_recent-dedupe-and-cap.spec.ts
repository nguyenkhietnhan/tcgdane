import { expect, test } from "@playwright/test";
import { fakeSearchApi } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-011: a repeated search appears once at the top and the list keeps the latest 10", async ({ page }) => {
  const search = new SearchPage(page);
  await fakeSearchApi(page, () => []);
  const terms = Array.from({ length: 11 }, (_, i) => `term${String(i + 1).padStart(2, "0")}`);
  await search.open("/");

  await test.step("1. Search 11 different terms, pressing Enter each time", async () => {
    for (const term of terms) await search.search(term);
  });

  await test.step("2. Clear the box", async () => {
    await search.clearBox();
    await expect(search.recentItems).toHaveCount(10);
    await expect(search.recentItems.first()).toHaveText("term11");
    await expect(search.panel).not.toContainText("term01");
  });

  await test.step("3. Search an earlier term again and press Enter", async () => {
    await search.search("term05");
  });

  await test.step("4. Clear the box", async () => {
    await search.clearBox();
    await expect(search.recentItems).toHaveCount(10);
    await expect(search.recentItems.first()).toHaveText("term05");
    await expect(search.recentItems.filter({ hasText: "term05" })).toHaveCount(1);
  });
});
