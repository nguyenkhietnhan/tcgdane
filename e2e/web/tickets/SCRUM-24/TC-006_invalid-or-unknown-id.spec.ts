import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { CardPage } from "../../pages/card.page";

// Precondition: none.
test("SCRUM-24 TC-006: an invalid id gives a not-found page", async ({ page }) => {
  const card = new CardPage(page);
  // Steps 1 and 2 are rejected before any database lookup, so they always run.
  await test.step("1. Open /cards/abc", async () => {
    await card.open("abc");
    await expect(card.notFoundHeading).toBeVisible();
  });

  await test.step("2. Open /cards/0", async () => {
    await card.open("0");
    await expect(card.notFoundHeading).toBeVisible();
  });
});

test("SCRUM-24 TC-006: an unknown id gives a not-found page", async ({ page }) => {
  // Step 3 looks the id up in the catalog, so the app needs a database.
  test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");
  const card = new CardPage(page);
  await test.step("3. Open a card page with an id no product has", async () => {
    await card.open("999999999");
    await expect(card.notFoundHeading).toBeVisible();
  });
});
