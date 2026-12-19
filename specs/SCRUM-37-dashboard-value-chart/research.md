# Research

- **Where to compute**: on the server, one value per day for 180 days in the shown currency; the client only slices and draws. Alternative: send price histories to the browser; rejected, the data grows with the holdings.
- **Reading history**: per source, in batches of 200 variants: the last point on or before the window start (one per variant), then every later point, in pages of 1,000. Alternative: a database function; rejected, it needs a migration on the hosted database and plain queries are enough.
- **Price runs**: the oldest recorded date and the dates in the window, so a row limit cannot move the start of recording. A database without the table is tolerated, as on the card page.
- **Last point equals the total**: each day uses the same formula as `portfolioValue` (sum market USD, convert once, add saved manual amounts).
- **Heading**: the page keeps its "Portfolios" h1; the dashboard uses an h2 "Your collection" above it.
