# Data model

No schema change. `holding`: an edit writes `quantity`, `condition` and, only when changed, `cost_usd`, `cost_vnd`, `cost_currency` (all three or all null). `variant_id`, `portfolio_id`, `purchase_date` and `override_*` are never written. Delete removes the one row.
