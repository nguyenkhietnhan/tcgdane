import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-018: search works when browser storage is unavailable", async ({ page }) => {
  const search = new SearchPage(page);
  // Any use of localStorage throws, as when storage is blocked.
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await fakeSearchApi(page, (q) => (q === "pikachu" ? [PIKACHU] : []));
  await search.open("/");

  await test.step("1. Type a term and press Enter", async () => {
    await search.search("pikachu");
    await expect(search.results).toHaveCount(1);
    await expect(search.panel.getByRole("alert")).toHaveCount(0);
  });

  await test.step("2. Clear the box", async () => {
    await search.clearBox();
    await expect(search.panel).toContainText("No recent searches yet");
    await expect(search.recentItems).toHaveCount(0);
    await expect(search.panel.getByRole("alert")).toHaveCount(0);
  });
});
