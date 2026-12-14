import { expect, test } from "@playwright/test";
import { fakeSearchApi } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-014: an empty or whitespace-only query shows recent searches, not an error", async ({ page }) => {
  const search = new SearchPage(page);
  const sent = await fakeSearchApi(page, () => []);
  await search.open("/");
  await search.search("pikachu");
  await search.clearBox();

  await test.step("1. Type only spaces in the search box", async () => {
    await search.type("   ");
    await expect(search.panel.getByRole("alert")).toHaveCount(0);
  });

  await test.step("2. Look at the panel", async () => {
    await expect(search.recentItems).toHaveText(["pikachu"]);
    expect(sent).not.toContain("   ");
    expect(sent).not.toContain("");
  });
});
