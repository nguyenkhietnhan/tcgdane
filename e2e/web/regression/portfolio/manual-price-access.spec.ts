import { expect, test } from "../../fixtures/holding";
import { accountConfigured, createVerifiedAccount, deleteAccount } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";
import { signInAs } from "../../helpers/sign-in";

test.describe("Manual price access", () => {
  test.skip(!accountConfigured, "Needs the local Supabase");

  test("SCRUM-36 TC-005: a visitor or another collector cannot reach the holding", async ({
    page,
    cards,
    holdings,
    main,
  }) => {
    const card = await cards([priced(12.34)]);
    await holdCard(main, card.cardId);
    await test.step("1. Open the portfolio address signed out", async () => {
      await holdings.open(main);
      await expect(holdings.main.getByRole("heading", { name: "Sign in to continue" })).toBeVisible();
      await expect(holdings.main.getByRole("button", { name: "Edit" })).toHaveCount(0);
    });
    await test.step("2. Open it signed in as a second collector", async () => {
      const other = await createVerifiedAccount("price-other");
      try {
        await signInAs(page, other);
        await holdings.open(main);
        await expect(holdings.notFound).toBeVisible();
        await expect(holdings.main.getByRole("button", { name: "Edit" })).toHaveCount(0);
      } finally {
        await deleteAccount(other);
      }
    });
  });
});
