import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("card page market prices", () => {
  test("SCRUM-28 TC-001: a priced variant shows its current USD price with its date", async ({ page }) => {
    const today = daysAgo(0);
    const variant = { finish: "Normal", checks: [{ date: today }], prices: [{ date: daysAgo(20), usd: 9 }, { date: daysAgo(3), usd: 12.34 }] };
    await withPriceCard(page, [variant], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the Prices section", async () => {
        await expect(card.priceLines).toHaveText([`Normal · en: $12.34 · Last updated ${shownDate(today)}`]);
      });
    });
  });

  test("SCRUM-28 TC-003: each priced variant shows its own price", async ({ page }) => {
    const today = daysAgo(0);
    await withPriceCard(page, [
      { finish: "Normal", checks: [{ date: today }], price: { date: today, usd: 1 } },
      { finish: "Holofoil", checks: [{ date: today }], price: { date: today, usd: 5 } },
    ], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceLines).toHaveText([
          `Holofoil · en: $5.00 · Last updated ${shownDate(today)}`,
          `Normal · en: $1.00 · Last updated ${shownDate(today)}`,
        ]);
      });
    });
  });

  test("SCRUM-28 TC-009: a stale price still shows with the Stale badge", async ({ page }) => {
    const checked = daysAgo(5);
    const variant = { finish: "Normal", checks: [{ date: checked }], price: { date: daysAgo(60), usd: 4 } };
    await withPriceCard(page, [variant], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceLines).toHaveText([`Normal · en: $4.00 · Last updated ${shownDate(checked)} Stale`]);
      });
      await test.step("2. Read the chart summary", async () => {
        await expect(card.chartText).toContainText(`to ${shownDate(checked)} $4.00.`);
      });
    });
  });

  test("SCRUM-28 TC-010: a variant that never got a price shows Insufficient data", async ({ page }) => {
    const today = daysAgo(0);
    await withPriceCard(page, [
      { finish: "Holofoil" },
      { finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(40), usd: 2 } },
    ], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceLines).toHaveText([
          "Holofoil · en: Insufficient data",
          `Normal · en: $2.00 · Last updated ${shownDate(today)}`,
        ]);
      });
      await test.step("2. Open the variant choice", async () => {
        await expect(card.variantSelect.getByRole("option")).toHaveText(["Normal · en"]);
      });
    });
  });
});
