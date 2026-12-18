import { expect, test } from "@playwright/test";
import { seedConfigured } from "../../helpers/browse-seed";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.skip(!seedConfigured, "needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY");

test.describe("card page price freshness", () => {
  test("SCRUM-26 TC-001: the Prices section shows a variant's last updated date", async ({ page }) => {
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: "2020-12-16" }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the Prices section", async () => {
        await expect(card.priceLines).toHaveText(["Normal · en: Last updated Dec 16, 2020 Stale"]);
      });
    });
  });

  test("SCRUM-26 TC-002: each variant shows its own date", async ({ page }) => {
    const older = daysAgo(10);
    const newer = daysAgo(0);
    await withPriceCard(page, [
      { finish: "Normal", checks: [{ date: older }] },
      { finish: "Holofoil", checks: [{ date: newer }] },
    ], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the Prices section", async () => {
        await expect(card.priceLines).toHaveText([
          `Holofoil · en: Last updated ${shownDate(newer)}`,
          `Normal · en: Last updated ${shownDate(older)} Stale`,
        ]);
      });
    });
  });

  test("SCRUM-26 TC-003: an unchanged price checked today is not stale", async ({ page }) => {
    const today = daysAgo(0);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(30), usd: 3 } }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the variant's line", async () => {
        await expect(card.priceLines).toHaveText([`Normal · en: $3.00 · Last updated ${shownDate(today)}`]);
      });
    });
  });

  test("SCRUM-26 TC-004: a price older than 48 hours is marked Stale", async ({ page }) => {
    const old = daysAgo(5);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: old }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the variant's line", async () => {
        await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(old)} Stale`]);
        await expect(card.priceLines.getByText("Stale", { exact: true })).toBeVisible();
      });
    });
  });

  test("SCRUM-26 TC-005: a price 48 hours old or less is not stale", async ({ page }) => {
    const recent = daysAgo(1);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: recent }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the variant's line", async () => {
        await expect(card.priceLines).toHaveText([`Normal · en: Last updated ${shownDate(recent)}`]);
      });
    });
  });

  test("SCRUM-26 TC-006: a variant without a price shows Insufficient data", async ({ page }) => {
    await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the variant's line", async () => {
        await expect(card.priceLines).toHaveText(["Normal · en: Insufficient data"]);
      });
    });
  });

  test("SCRUM-26 TC-007: a signed-out visitor sees the freshness information", async ({ page }) => {
    // Precondition: not signed in (a fresh browser).
    const today = daysAgo(0);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: today }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(page).toHaveURL((url) => /^\/cards\/\d+$/.test(url.pathname));
        // The card and its prices need no sign-in; only adding it does, in a part of its own (SCRUM-31).
        await expect(card.main.getByRole("article").getByText(/sign in/i)).toHaveCount(0);
        await expect(card.main.getByRole("article")).toContainText("Prices");
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the Prices section", async () => {
        await expect(card.priceLines).toBeVisible();
        await expect(card.priceLines).toContainText([`Last updated ${shownDate(today)}`]);
      });
    });
  });

  test("SCRUM-26 TC-009: priced and unpriced variants each show their own state", async ({ page }) => {
    const today = daysAgo(0);
    const old = daysAgo(5);
    await withPriceCard(page, [
      { finish: "Normal", checks: [{ date: today }] },
      { finish: "Holofoil", checks: [{ date: old }] },
      { finish: "Reverse Holofoil" },
    ], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.pricesSection).toBeVisible();
      });
      await test.step("2. Read the three lines", async () => {
        await expect(card.priceLines).toHaveText([
          `Holofoil · en: Last updated ${shownDate(old)} Stale`,
          `Normal · en: Last updated ${shownDate(today)}`,
          "Reverse Holofoil · en: Insufficient data",
        ]);
      });
    });
  });
});
