import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

test("SCRUM-22 TC-013: a card without an image or a rarity still shows as a usable row", async ({ page }) => {
  const search = new SearchPage(page);
  await fakeSearchApi(page, (q) => {
    if (q === "noimage") return [{ ...PIKACHU, id: 10, name: "No Image Card", imageUrl: null }];
    if (q === "norarity") return [{ ...PIKACHU, id: 11, name: "No Rarity Card", rarity: null }];
    return [];
  });
  await search.open("/");

  await test.step("1. Search the card with no image", async () => {
    await search.type("noimage");
    await expect(search.results).toHaveCount(1);
    const row = search.results.first();
    await expect(row.getByTestId("image-placeholder")).toBeVisible();
    await expect(row.locator("img")).toHaveCount(0);
    await expect(row).toContainText("No Image Card");
    await expect(row).toContainText("Base Set");
    await expect(row).toContainText("#025");
    await expect(row).toContainText("Common");
  });

  await test.step("2. Search the card with no rarity", async () => {
    await search.type("norarity");
    await expect(search.results).toHaveCount(1);
    await expect(search.results.first()).toContainText("No Rarity Card");
    await expect(search.results.first()).toContainText("Base Set");
    await expect(search.results.first()).toContainText("#025");
    await expect(search.results.first()).not.toContainText("Common");
  });
});
