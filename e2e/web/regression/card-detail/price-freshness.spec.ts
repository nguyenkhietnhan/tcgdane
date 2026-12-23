import { expect, test } from "@playwright/test";
import { daysAgo, shownDate } from "../../helpers/dates";
import { withPriceCard } from "../../helpers/price-card";

test.describe("card page price freshness", () => {
  test("SCRUM-26 TC-001: the price box shows a variant's last updated date", async ({ page }) => {
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: "2020-12-16" }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText("Last updated Dec 16, 2020 Stale");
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
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(newer)}`);
        await expect(async () => {
          await card.pickPrinting("Normal");
          await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(older)} Stale`, { timeout: 1000 });
        }).toPass();
      });
    });
  });

  test("SCRUM-26 TC-003: an unchanged price checked today is not stale", async ({ page }) => {
    const today = daysAgo(0);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: today }], price: { date: daysAgo(30), usd: 3 } }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(today)}`);
      });
    });
  });

  test("SCRUM-26 TC-004: a price older than 48 hours is marked Stale", async ({ page }) => {
    const old = daysAgo(5);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: old }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(old)} Stale`);
        await expect(card.priceUpdated.getByText("Stale", { exact: true })).toBeVisible();
      });
    });
  });

  test("SCRUM-26 TC-005: a price 48 hours old or less is not stale", async ({ page }) => {
    const recent = daysAgo(1);
    await withPriceCard(page, [{ finish: "Normal", checks: [{ date: recent }] }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText(`Last updated ${shownDate(recent)}`);
      });
    });
  });

  test("SCRUM-26 TC-006: a variant without a price shows Insufficient data", async ({ page }) => {
    await withPriceCard(page, [{ finish: "Normal" }], async (card, open) => {
      await test.step("1. Open the card page", async () => {
        await open();
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toHaveText("Insufficient data");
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
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read the price box", async () => {
        await expect(card.priceUpdated).toBeVisible();
        await expect(card.priceUpdated).toContainText(`Last updated ${shownDate(today)}`);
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
        await expect(card.priceBox).toBeVisible();
      });
      await test.step("2. Read each printing", async () => {
        // None has a price, so the first one is chosen.
        for (const [name, text] of [
          ["Holofoil", `Last updated ${shownDate(old)} Stale`],
          ["Normal", `Last updated ${shownDate(today)}`],
          ["Reverse Holofoil", "Insufficient data"],
        ]) {
          await expect(async () => {
            await card.pickPrinting(name);
            await expect(card.priceUpdated).toHaveText(text, { timeout: 1000 });
          }).toPass();
        }
      });
    });
  });
});
