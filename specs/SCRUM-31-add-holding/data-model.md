# Data model

No new table or column. `holding` as in `20261211043645_collector_data.sql`.

**Match** (merge target): same `portfolio_id`, `variant_id`, `condition` (null equals null), `purchase_date`, `cost_currency` (null equals null), and the cost in the entered currency (`cost_usd` for USD, `cost_vnd` for VND); `override_currency` is null. Oldest match wins. Merged quantity at most 100,000.

**Validation**: quantity 1 to 100,000; cost optional, >= 0, USD 2 decimals <= 1,000,000, VND whole <= 25,000,000,000; date 1996-01-01 to today; condition required exactly for ungraded cards.
