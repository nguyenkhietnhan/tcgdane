# Data model

No table, column or policy changes.

Read per variant: `price_check (source, last_checked_on)`.

| State | Condition | Shown |
|---|---|---|
| none | no `price_check` row | Insufficient data |
| fresh | now - (newest date 20:00 UTC) <= 48 h | Last updated <Mon D, YYYY> |
| stale | otherwise | Last updated <Mon D, YYYY> + Stale |
