import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { withRunCard } from "../../helpers/price-run";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("card page chart and missed days", () => {
  test("SCRUM-86 TC-001: the line breaks over days that were not checked", async ({ page }) => {
    await withRunCard(page, { recorded: ["2026-01-02", "2026-01-03", "2026-01-06", "2026-01-09", "2026-01-10"] }, async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.chart).toBeVisible();
        await card.chartReady();
      });
      await test.step("2. Choose the range", async () => {
        await card.range("7D").check();
      });
      await test.step("3. Look at the chart", async () => {
        // Jan 3 and 6 stand alone, Jan 9 to 10 is the only line: nothing is drawn over Jan 4, 5, 7 and 8.
        await expect(card.chartLine).toHaveCount(1);
        await expect(card.chartLine).toHaveAttribute("points", "508.6,100.0 592.0,100.0");
        await expect(card.chartDots).toHaveCount(2);
        await expect(card.chartDots.nth(0)).toHaveAttribute("cx", "8.0");
        await expect(card.chartDots.nth(1)).toHaveAttribute("cx", "258.3");
      });
    });
  });

  test("SCRUM-86 TC-002: the summary says how many days were not checked", async ({ page }) => {
    await withRunCard(page, { recorded: ["2026-01-02", "2026-01-03", "2026-01-06", "2026-01-09", "2026-01-10"] }, async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.chart).toBeVisible();
        await card.chartReady();
      });
      await test.step("2. Choose the range", async () => {
        await card.range("7D").check();
      });
      await test.step("3. Read the text summary", async () => {
        await expect(card.chartText).toHaveText("Normal · en, Jan 3, 2026 $5.00 to Jan 10, 2026 $5.00. Lowest $5.00, highest $5.00. 4 days in this range not checked.");
      });
    });
  });

  test("SCRUM-86 TC-003: days before recording started are drawn as before", async ({ page }) => {
    await withRunCard(page, { recorded: ["2026-01-08", "2026-01-09", "2026-01-10"] }, async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.chart).toBeVisible();
        await card.chartReady();
      });
      await test.step("2. Choose the range", async () => {
        await card.range("7D").check();
      });
      await test.step("3. Look at the chart", async () => {
        await expect(card.chartLine).toHaveCount(1);
        await expect(card.chartLine).toHaveAttribute("points", new RegExp("^(\\S+ ){7}\\S+$"));
        await expect(card.chartDots).toHaveCount(0);
        await expect(card.chartText).toHaveText("Normal · en, Jan 3, 2026 $5.00 to Jan 10, 2026 $5.00. Lowest $5.00, highest $5.00.");
      });
    });
  });
});
