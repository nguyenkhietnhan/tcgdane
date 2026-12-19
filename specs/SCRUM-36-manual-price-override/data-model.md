# Data model

`holding` (existing): `override_usd numeric(14,2)`, `override_vnd numeric(18,2)`, `override_currency` ('USD' | 'VND'). All three set or all null; each amount at least 0.

- Set: entered amount kept as typed; the other converted at the day's rate (D19).
- Changed only when amount or currency changes. Empty input sets all three to null.
- A holding with an override is never a merge target (existing `add_holding`).
