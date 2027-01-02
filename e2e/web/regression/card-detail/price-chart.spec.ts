import { expect, test } from "@playwright/test";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.describe("card page price chart", () => {
  test("SCRUM-28 TC-004: the chart opens with 1M selected", async ({ page }) => {
    const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(40), usd: 2 } };
    await withPriceCard(page, [variant], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.chartDrawing).toBeVisible();
        await expect(card.chartText).toContainText("Normal · en,");
        await expect(card.range("1M")).toBeChecked();
        await expect(card.chart.getByRole("radio")).toHaveCount(4);
        for (const key of ["1W", "3M", "All"]) await expect(card.range(key)).not.toBeChecked();
        await expect(card.variantNames).toHaveText(["Normal"]);
      });
    });
  });

  test("SCRUM-28 TC-005: picking a range changes the chart", async ({ page }) => {
    const variant = {
      finish: "Normal",
      checks: [{ date: daysAgo(0) }],
      prices: [{ date: daysAgo(200), usd: 1 }, { date: daysAgo(100), usd: 2 }, { date: daysAgo(20), usd: 3 }, { date: daysAgo(3), usd: 4 }],
    };
    const summary = (days: number, first: string, lowest: string) =>
      `Normal · en, ${shownDate(daysAgo(days))} ${first} to ${shownDate(daysAgo(0))} $4.00. Lowest ${lowest}, highest $4.00.`;
    await withPriceCard(page, [variant], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await card.chartReady();
        await expect(card.range("1M")).toBeChecked();
        await expect(card.chartText).toHaveText(summary(30, "$2.00", "$2.00"));
      });
      await test.step("2. Pick each of 1W, 3M, All", async () => {
        for (const [key, days, first] of [["1W", 7, "$3.00"], ["3M", 90, "$2.00"], ["All", 200, "$1.00"]] as const) {
          await card.pickRange(key);
          await expect(card.range(key)).toBeChecked();
          await expect(card.chartText).toHaveText(summary(days, first, first));
          await expect(card.chartDrawing).toBeVisible();
          // One point per day of the range, both ends included.
          await expect(card.chartLine).toHaveAttribute("points", new RegExp(`^(\\S+ ){${days}}\\S+$`));
        }
      });
    });
  });

  test("SCRUM-28 TC-006: a range longer than the history says not enough history", async ({ page }) => {
    const variant = { finish: "Normal", checks: [{ date: daysAgo(0) }], price: { date: daysAgo(10), usd: 2 } };
    await withPriceCard(page, [variant], async (card, open) => {
      const expectShort = async () => {
        await expect(card.chartText).toHaveText("not enough history");
        await expect(card.chartLine).toHaveCount(0);
      };
      await test.step("1. Open the card page", async () => {
        await open();
        await card.chartReady();
        await expectShort();
      });
      await test.step("2. Pick 1W, then All", async () => {
        for (const [key, points] of [["1W", 8], ["All", 11]] as const) {
          await card.pickRange(key);
          await expect(card.chartDrawing).toBeVisible();
          await expect(card.chartLine).toHaveAttribute("points", new RegExp(`^(\\S+ ){${points - 1}}\\S+$`));
        }
      });
      await test.step("3. Pick 3M", async () => {
        await card.pickRange("3M");
        await expectShort();
      });
    });
  });
});
