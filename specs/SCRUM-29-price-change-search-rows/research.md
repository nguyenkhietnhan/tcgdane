# Research

## Reading prices for up to 20 cards

- **Decision**: two reads. (1) variants of the result cards with `price_check`. (2) for each distinct chosen source (today only `tcgcsv`), the newest 2 `price_point` rows of each variant, filtered to that source.
- **Rationale**: at most one point per source and day, all on or before the last checked date, so the newest 2 hold both the current price and the price one day earlier. The API's row limit can never cut needed history, and other sources cannot crowd it out. No migration, so no manual step on the hosted database.
- **Rejected**: reading all history (row limit, slow); a SQL function (needs a hosted migration for no gain at 20 cards).

## Money

- **Decision**: the route returns USD numbers, the currency and the rate; the panel formats with `lib/money.ts`.

## Currency switch

- **Decision**: the box searches again when it gets focus, so a new currency applies without retyping.
