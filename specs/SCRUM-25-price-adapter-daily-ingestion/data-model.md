# Data model

No new table or column.

- `price_point (variant_id, source, effective_date, market_price_usd)`: one row per change. `source` is `tcgcsv`.
- `price_check (variant_id, source, last_checked_on)`: the latest source data date with a price for the variant.
- `variant`: read with `language = 'en'`, `grade_company is null`, product `type = 'card'`.

## Rules, per variant and source, for data date D

| State | Price point | Check date |
|---|---|---|
| `last_checked_on` > D | nothing (stale) | unchanged |
| a point exists on D with another price | replaced | D |
| no point yet, or latest price differs | inserted on D | D |
| latest price equal | nothing | D |

A price of 0 or less is never written.
