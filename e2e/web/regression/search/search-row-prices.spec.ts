import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo } from "../../helpers/dates";
import { moved, withSearchCards } from "../../helpers/search-price";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("search row prices", () => {
  test("SCRUM-29 TC-001: a row shows the finish, the price and a rise", async ({ page }) => {
    await withSearchCards(page, { Riser: [moved("Normal", 10, 12.5)] }, async (search, term, row) => {
      await test.step("1. Search for the card", async () => {
        await search.open("/");
        await search.type(term);
        await expect(row("Riser")).toHaveCount(1);
      });

      await test.step("2. Read the row", async () => {
        const card = row("Riser");
        await expect(card.getByTestId("image-placeholder")).toBeVisible();
        await expect(card).toContainText(`E2E Rows ${term}`);
        await expect(card).toContainText("#1");
        await expect(card).toContainText("Common");
        await expect(card).toContainText("Normal");
        await expect(card.getByTestId("row-price")).toHaveText("$12.50");
        await expect(card.getByTestId("row-change")).toHaveText("\u25B2 +$2.50 (+25.00%)");
        await expect(card.getByTestId("row-change")).toHaveCSS("color", "rgb(15, 107, 47)");
      });
    });
  });

  test("SCRUM-29 TC-002: a fall is shown red with a minus and a down mark", async ({ page }) => {
    await withSearchCards(page, { Faller: [moved("Normal", 10, 7.5)] }, async (search, term, row) => {
      await test.step("1. Search for the card", async () => {
        await search.open("/");
        await search.type(term);
        await expect(row("Faller")).toHaveCount(1);
      });

      await test.step("2. Read the price and the change", async () => {
        const card = row("Faller");
        await expect(card.getByTestId("row-price")).toHaveText("$7.50");
        await expect(card.getByTestId("row-change")).toHaveText("\u25BC \u2212$2.50 (\u221225.00%)");
        await expect(card.getByTestId("row-change")).toHaveCSS("color", "rgb(179, 38, 30)");
      });
    });
  });

  test("SCRUM-29 TC-003: cards without price data show dashes", async ({ page }) => {
    const cards = { NoVariant: [], NoPrice: [{ finish: "Normal", checks: [{ date: daysAgo(0) }] }], Priced: [moved("Normal", 1, 2)] };
    await withSearchCards(page, cards, async (search, term, row) => {
      await test.step("1. Search for both cards", async () => {
        await search.open("/");
        await search.type(term);
        await expect(search.results).toHaveCount(3);
      });

      await test.step("2. Read each row", async () => {
        // A priced card beside them shows that prices were read at all.
        await expect(row("Priced").getByTestId("row-price")).toHaveText("$2.00");
        for (const label of ["NoVariant", "NoPrice"]) {
          await expect(row(label).getByTestId("row-price")).toHaveText("\u2014");
          await expect(row(label).getByTestId("row-change")).toHaveText("\u2014");
          await expect(row(label)).not.toContainText("Normal");
        }
      });
    });
  });

  test("SCRUM-29 TC-005: a row shows the first priced variant and names it", async ({ page }) => {
    const variants = [moved("Reverse Holofoil", 1, 2), moved("Holofoil", 5, 6), { finish: "Normal" }];
    await withSearchCards(page, { Ordered: variants }, async (search, term, row) => {
      await test.step("1. Search for the card", async () => {
        await search.open("/");
        await search.type(term);
        await expect(row("Ordered")).toHaveCount(1);
      });

      await test.step("2. Read the row", async () => {
        await expect(row("Ordered")).toContainText("Holofoil");
        await expect(row("Ordered")).not.toContainText("Reverse Holofoil");
        await expect(row("Ordered")).not.toContainText("Normal");
        await expect(row("Ordered").getByTestId("row-price")).toHaveText("$6.00");
      });
    });
  });
});
