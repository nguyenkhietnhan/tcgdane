import { expect, test } from "@playwright/test";
import { CardPage } from "../../pages/card.page";

test.describe("bad card address", () => {
  test("SCRUM-54 TC-005: a bad card address shows not found", async ({ page }) => {
    const card = new CardPage(page);
    // Precondition: none. The id is not a plain whole number.
    await test.step("1. Open the card page with a bad id", async () => {
      await card.open("abc");
      await expect(card.notFoundHeading).toBeVisible();
    });
  });
});
