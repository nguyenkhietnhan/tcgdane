# Research

- **Atomic merge**: Decision: a `security invoker` function `add_holding` that locks the portfolio row `for no key update` (serializes adds into one portfolio; also waits for `delete_portfolio`'s `for update`). Rejected: unique index (no-cost and override rows make it awkward and existing rows may collide); app-only read then write (double submit makes two rows).
- **Database without the function**: Decision: on `PGRST202`, plain select then update or insert, as `delete_portfolio` does. The hosted migration is applied by hand.
- **Latest price**: Decision: as `row-prices.ts`: newest-checked source per variant, then one point of that source. Rejected: embedding all history (row limit, size).
- **Today**: the form sends the browser's date as `today`; the server accepts a purchase date up to the smaller of that and the date in UTC+14.
- **Holding page**: `/portfolio/[id]`; unknown, foreign or malformed id is `notFound()`.
