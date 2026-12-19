import { expect, test } from "../../fixtures/holding";
import { accountConfigured } from "../../helpers/account";
import { holdCard } from "../../helpers/holding-seed";
import { priced } from "../../helpers/holding-values";

const usd = "Enter an amount from 0 to 1,000,000 with at most 2 decimals, without commas.";
const vnd = "Enter a whole number of dong from 0 to 25,000,000,000, without commas.";

test.skip(!accountConfigured, "Needs the local Supabase");

test("SCRUM-36 TC-007: invalid prices are refused", async ({ cards, form: _signedIn, holdings, main }) => {
  const card = await cards([priced(12.34)]);
  await holdCard(main, card.cardId);
  await holdings.open(main);
  await holdings.edit();
  const values = [
    ["1,000", "USD", usd],
    ["1.234", "USD", usd],
    ["1000001", "USD", usd],
    ["10.5", "VND", vnd],
  ] as const;
  for (const [index, [amount, currency, message]] of values.entries()) {
    await test.step(`${index + 1}. Enter ${amount} ${currency} and save`, async () => {
      await holdings.price.fill(amount);
      await holdings.priceCurrency.selectOption(currency);
      await holdings.save.click();
      await expect(holdings.price).toHaveAccessibleDescription(message);
      await expect(holdings.price).toHaveAttribute("aria-invalid", "true");
      await expect(holdings.save).toBeEnabled();
    });
  }
  await test.step("5. Reload", async () => {
    await holdings.open(main);
    await expect(holdings.items).toContainText("Value: $12.34");
    await expect(holdings.items).not.toContainText("Manual price");
  });
});
