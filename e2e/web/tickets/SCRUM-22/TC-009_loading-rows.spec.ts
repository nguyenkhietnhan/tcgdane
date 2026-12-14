import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-009: loading rows are shown while waiting for the answer", async ({ page }) => {
  const search = new SearchPage(page);
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await fakeSearchApi(page, async () => {
    await held;
    return [PIKACHU];
  });
  await search.open("/");

  await test.step("1. Type a term", async () => {
    await search.type("pikachu");
  });

  await test.step("2. Look at the panel before the answer arrives", async () => {
    await expect(search.loadingRows).toHaveCount(3);
    await expect(search.results).toHaveCount(0);
  });

  await test.step("3. Let the answer arrive", async () => {
    release();
    await expect(search.results).toHaveCount(1);
    await expect(search.loadingRows).toHaveCount(0);
  });
});
