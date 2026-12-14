import { expect, test } from "@playwright/test";
import { fakeSearchApi, PIKACHU } from "../../helpers/search-api";
import { SearchPage } from "../../pages/search.page";

// The answers come from a fake /api/search, so no catalog or account is needed.
test("SCRUM-20 TC-002: a guest searches and sees results", async ({ page }) => {
  const search = new SearchPage(page);
  await fakeSearchApi(page, (q) => (q === "pikachu" ? [PIKACHU] : []));

  await test.step("1. Open /", async () => {
    await search.open("/");
  });

  await test.step("2. Type a card name into the top bar search box", async () => {
    await search.type("pikachu");
    await expect(search.results).toHaveCount(1);
    await expect(search.results.first()).toContainText("Pikachu");
    await expect(search.results.first()).toContainText("Base Set");
  });

  // Overall: no sign-in step or redirect stood in the way.
  await expect(page).toHaveURL(/\/$/);
});
