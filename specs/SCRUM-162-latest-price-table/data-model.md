# Data model

## latest_price

| Column | Type | Rule |
|---|---|---|
| `variant_id` | bigint | primary key, references `variant`, on delete cascade |
| `source` | text | not blank; the source with the newest `price_check.last_checked_on` (same day: first name) |
| `market_price_usd` | numeric(12,2) | the newest `price_point` of that source; not negative, not NaN |

A variant whose chosen source has no point has no row. Derived data: never written by hand or by jobs directly.

Access: `select` for `anon` and `authenticated`; all for `service_role`; row-level security with a read policy.
