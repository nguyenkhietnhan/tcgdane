# Research

## Which date and when is it stale

- **Decision**: show `price_check.last_checked_on` (newest across sources); stale when `now - (date + 20:00 UTC) > 48 h`.
- **Rationale**: the check date moves even when the price does not. TCGCSV publishes about 20:00 UTC; the job is scheduled 21:30 UTC and can start hours late.
- **Alternatives**: the price point date (an unchanged price would look old); counting from 00:00 UTC (marks a healthy feed stale when a run is late).

## Daily snapshot

- **Decision**: no change. `price_point` (on change) plus `price_check` from P-01 are the history.
- **Alternatives**: one row per day per variant: about 30,000 rows a day, too much for the free tier.
