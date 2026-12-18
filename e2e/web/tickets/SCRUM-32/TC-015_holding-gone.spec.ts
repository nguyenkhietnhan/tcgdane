import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { call } from "../../helpers/browse-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-015: a holding that no longer exists is reported", async ({ cards, form: _signedIn, holdings, main }) => {
  const gone = await cards([{ finish: "Normal" }]);
  const kept = await cards([{ finish: "Normal" }]);
  await holdCard(main, gone.cardId);
  await holdCard(main, kept.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit on one", async () => {
    await holdings.edit(gone.name);
    await expect(holdings.quantity).toHaveValue("1");
  });
  await test.step("2. Delete that holding elsewhere", async () => {
    // Only the card's variant is held once, so deleting by variant removes that holding.
    const [variant] = (await call("GET", `variant?product_id=eq.${gone.cardId}&select=id`)) as { id: number }[];
    await call("DELETE", `holding?portfolio_id=eq.${main}&variant_id=eq.${variant.id}`);
  });
  await test.step("3. Save", async () => {
    await holdings.save.click();
    await expect(holdings.alerts).toHaveText("This holding no longer exists.");
    await expect(holdings.items).toHaveCount(1);
    await expect(holdings.items).toContainText(kept.name);
  });
});
