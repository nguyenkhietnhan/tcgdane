import { expect, type Page, test } from "@playwright/test";
import { createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { type BrowseSeed, numberedCards, removeSets, seedSets, uniqueTag } from "../../helpers/browse-seed";
import { signInAs } from "../../helpers/sign-in";

const count = (page: Page) => page.getByTestId("result-count");
const tiles = (page: Page) => page.getByRole("main").getByRole("article");

/** Chooses the seeded set and applies. The form works before the page is interactive too. */
async function filterBySet(page: Page, name: string) {
  await page.getByLabel("Set", { exact: true }).selectOption({ label: name });
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/[?&]set=\d+/);
}

test.describe("Explore", () => {
  let seed: BrowseSeed;
  let setName: string;
  let cardName: string;

  test.beforeEach(async () => {
    const tag = uniqueTag();
    setName = `Explore ${tag}`;
    cardName = `Ex${tag} 01`;
    const cards = numberedCards(`Ex${tag}`, 26);
    cards[0].variants = [{ finish: "Normal" }];
    cards[1].variants = [{ finish: "Normal" }];
    seed = await seedSets(tag, [{ slug: "x", name: setName, releaseDate: "2000-01-01", cards }]);
  });
  test.afterEach(async () => {
    await removeSets(seed);
  });

  test("SCRUM-137 TC-001: a set filter narrows the cards", async ({ page }) => {
    await page.goto("/explore");
    await filterBySet(page, setName);
    await expect(count(page)).toHaveText("26 cards");
    await expect(tiles(page)).toHaveCount(24);
    await expect(tiles(page).first()).toContainText(cardName);

    await page.getByLabel("Name or number").fill(cardName);
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(count(page)).toHaveText("1 card");
  });

  test("SCRUM-137 TC-002: the next page keeps the filter", async ({ page }) => {
    await page.goto("/explore");
    await filterBySet(page, setName);
    await page.getByRole("link", { name: "Next" }).click();
    await expect(page).toHaveURL(/[?&]set=\d+&page=2$/);
    await expect(page.getByText("Page 2 of 2")).toBeVisible();
    await expect(count(page)).toHaveText("26 cards");
    await expect(tiles(page)).toHaveCount(2);
  });

  test("SCRUM-137 TC-003: the list view shows the same cards as rows", async ({ page }) => {
    await page.goto("/explore");
    await filterBySet(page, setName);
    await page.getByRole("navigation", { name: "View" }).getByRole("link", { name: "List" }).click();
    await expect(page).toHaveURL(/view=list/);
    await expect(count(page)).toHaveText("26 cards");
    await expect(tiles(page)).toHaveCount(24);
  });

  test("SCRUM-137 TC-004: a collector adds a card from Explore and finds it under Owned", async ({ page }) => {
    const account = await createVerifiedAccount("explore");
    try {
      await signInAs(page, account);
      await page.goto("/explore");
      await filterBySet(page, setName);
      await page.getByRole("button", { name: `Add ${cardName} to your portfolio` }).click();
      await expect(page.getByText("Added 1 Normal to Main")).toBeVisible();

      await page.getByLabel("Owned").selectOption("yes");
      await page.getByRole("button", { name: "Apply" }).click();
      await expect(count(page)).toHaveText("1 card");
      await page.getByRole("navigation", { name: "View" }).getByRole("link", { name: "List" }).click();
      await expect(page.getByText("Qty 1")).toBeVisible();

      // Under "Not owned" the added card leaves the list, and the page still says it was added.
      await page.getByLabel("Owned").selectOption("no");
      const second = cardName.replace(/01$/, "02");
      await page.getByLabel("Name or number").fill(second);
      await page.getByRole("button", { name: "Apply" }).click();
      await page.getByRole("button", { name: `Add ${second} to your portfolio` }).click();
      await expect(page.getByText(`Added 1 ${second} (Normal) to Main`)).toBeVisible();
      await expect(count(page)).toHaveText("0 cards");
    } finally {
      // Before the cards are removed: a held variant cannot be deleted.
      await deleteAccount(account);
    }
  });
});
