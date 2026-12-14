import { expect, test } from "@playwright/test";
import { fakeSearchApi } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-012: recent searches can be cleared", async ({ page }) => {
  const search = new SearchPage(page);
  await fakeSearchApi(page, () => []);
  await search.open("/");
  await search.search("pikachu");

  await test.step("1. Clear the search box", async () => {
    await search.clearBox();
    await expect(search.recentItems).toHaveText(["pikachu"]);
  });

  await test.step("2. Choose the clear action", async () => {
    await search.clearButton.click();
    await expect(search.recentItems).toHaveCount(0);
    await expect(search.panel).toContainText("No recent searches yet");
  });

  await test.step("3. Reload the page and clear the box", async () => {
    await page.reload();
    await search.waitUntilReady();
    await search.box.click();
    await expect(search.panel).toContainText("No recent searches yet");
    await expect(search.recentItems).toHaveCount(0);
  });
});
