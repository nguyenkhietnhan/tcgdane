# Server action `editHolding(portfolioId, holdingId, shown, input)`

- `shown`: quantity, condition, cost, override (null when none). The write applies only while all still match.
- `input`: quantity, condition, cost, costCurrency, price, priceCurrency (all text). Empty price clears the override.
- Errors: `errors.price` for an invalid price or no stored rate; other results as before (`ok`, `changed`, `gone`).
