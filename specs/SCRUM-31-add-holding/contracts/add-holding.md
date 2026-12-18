# Contract: add a holding

## Database `add_holding(p_portfolio_id, p_variant_id, p_condition, p_quantity, p_purchase_date, p_cost_usd, p_cost_vnd, p_cost_currency) returns jsonb`

`security invoker`, execute for `authenticated` only.

| status | meaning |
|---|---|
| `added` | new holding |
| `merged` | quantity raised |
| `gone` | no such portfolio for the caller |
| `refused` | caller may not write (unverified) |
| `too_many` | merged quantity would pass 100,000 |

## Server action `addHolding(cardId, input)`

`input`: `portfolioId, variantId, condition, quantity, purchaseDate, today, cost, costCurrency` (strings).
Returns `{status:"added"|"merged", quantity, portfolioId, portfolioName}` or `{status:"error", message?, errors?: {quantity?, cost?, date?, condition?}}`. A signed-out caller is redirected to sign in with the card as return path.

## Messages

- `Enter a whole number from 1 to 100,000.`
- `Enter an amount from 0 to 1,000,000 with at most 2 decimals, without commas.`
- `Enter a whole number of dong from 0 to 25,000,000,000, without commas.`
- `Enter a date from 1 January 1996 to today.`
- `Choose a condition.`
- `No exchange rate is stored, so a cost cannot be saved. Clear the cost to save without it.`
- `Verify your email before adding cards.`
- `That portfolio no longer exists.`
- `That variant is not part of this card.`
- `One holding can have at most 100,000 copies.`
- `Your change was not saved. Please try again.`
- Success: `Added 2 to Main.` / `Added 3 to an existing holding in Main.` plus link `View portfolio`.
