# Data model

No schema change. Read: `holding` (own rows), `variant.price_check`, `price_point`, `price_run`, `fx_rate`.

Computed, not stored:

- **DashboardHolding**: variant id, quantity, cost, manual price, source, last checked date, price points (oldest first).
- **Dashboard**: total, gain, holdings covered and counted, unpriced count, and the series: 181 days (date, value, checked) ending on the newest check among market-priced holdings, plus the first day from which every market-priced holding has a price (null when nothing has a price).
