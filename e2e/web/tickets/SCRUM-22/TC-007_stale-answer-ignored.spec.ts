import { expect, test } from "@playwright/test";
import { CHARIZARD, fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-007: an older, slower answer does not replace a newer one", async ({ page }) => {
  const search = new SearchPage(page);
  let releaseFirst!: () => void;
  const firstAnswerHeld = new Promise<void>((resolve) => (releaseFirst = resolve));
  // The answer for "pi" is held back; "pika" answers at once.
  await fakeSearchApi(page, async (q) => {
    if (q === "pi") {
      await firstAnswerHeld;
      return [CHARIZARD];
    }
    return q === "pika" ? [PIKACHU] : [];
  });
  await search.open("/");

  await test.step("1. Type a term; its answer is delayed", async () => {
    await search.type("pi");
    await expect(search.loadingRows.first()).toBeVisible();
  });

  await test.step("2. Keep typing before the first answer arrives", async () => {
    await search.type("pika");
    await expect(search.results).toHaveCount(1);
    await expect(search.results.first()).toContainText("Pikachu");
  });

  await test.step("3. Let the delayed answer for \"pi\" arrive", async () => {
    releaseFirst();
    await expect(search.results).toHaveCount(1);
    await expect(search.results.first()).toContainText("Pikachu");
    await expect(search.panel).not.toContainText("Charizard");
  });
});
