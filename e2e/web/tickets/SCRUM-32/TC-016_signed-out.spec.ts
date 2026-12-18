import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { call } from "../../helpers/browse-seed";
import { holdCard } from "../../helpers/holding-seed";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-32 TC-016: a signed-out collector is sent to sign in", async ({ page, cards, form: _signedIn, holdings, main }) => {
  const card = await cards([{ finish: "Normal" }]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await test.step("1. Choose Edit", async () => {
    await holdings.edit();
    await expect(holdings.save).toBeEnabled();
  });
  await test.step("2. End the session elsewhere", async () => {
    await page.context().clearCookies();
  });
  await test.step("3. Save", async () => {
    await holdings.quantity.fill("2");
    await holdings.save.click();
    await expect(page).toHaveURL(`/sign-in?next=${encodeURIComponent(`/portfolio/${main}`)}`);
  });
  expect(await call("GET", `holding?portfolio_id=eq.${main}&select=quantity`)).toEqual([{ quantity: 1 }]);
});
