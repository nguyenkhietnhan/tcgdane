import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-019: a search is saved only on Enter or when a result is opened", async ({ page }) => {
  const search = new SearchPage(page);
  await fakeSearchApi(page, (q) => (q === "pika" ? [PIKACHU] : []));
  await search.open("/");

  await test.step("1. Type a term without pressing Enter", async () => {
    await search.type("pika");
    await expect(search.results).toHaveCount(1);
  });

  await test.step("2. Clear the box", async () => {
    await search.clearBox();
    await expect(search.recentItems).toHaveCount(0);
    await expect(search.panel).toContainText("No recent searches yet");
  });

  await test.step("3. Type the term, press Enter, clear the box", async () => {
    await search.search("pika");
    await search.clearBox();
    await expect(search.recentItems).toHaveText(["pika"]);
  });

  await test.step("4. Clear recent searches, type a term and open a result, then return to an empty box", async () => {
    await search.clearButton.click();
    await expect(search.recentItems).toHaveCount(0);
    await search.type("pika");
    await expect(search.results).toHaveCount(1);
    await search.results.first().click();
    await expect(page).toHaveURL(/\/cards\/1$/);
    // The result page loads fresh, so the box is empty again; wait until it works.
    await search.waitUntilReady();
    await expect(search.box).toHaveValue("");
    await expect(search.recentItems).toHaveText(["pika"]);
  });
});
