# Server actions of `/portfolio/[id]`

`Shown = { quantity, condition | null, cost: { usd, vnd, currency } | null }`: the holding as the collector saw it.

- `editHolding(portfolioId, holdingId, shown, { quantity, condition, cost, costCurrency })`
- `removeHolding(portfolioId, holdingId, shown)`

Result: `ok`; `changed` (nothing written, page read again); `gone` (same); `error` with field messages or one message (page not read again). Signed out: redirect to sign-in with the portfolio as return path. Unverified: verify-email message.
