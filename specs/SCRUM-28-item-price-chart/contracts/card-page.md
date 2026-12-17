# Contract: Prices section of /cards/[id]

- Line: `<variant>: <amount> · Last updated <date>` plus `Stale`; without an amount `<variant>: Last updated <date>`; `<variant>: Insufficient data`.
- VND without a rate: `Prices in VND are unavailable right now.`; no amounts, no chart.
- Chart (only with a priced variant): a "Variant" select, a "Range" radio group (1D, 7D, 1M, 3M, 6M; 1M first), then either the line and summary, or `not enough history`.
- Summary: `<variant>, <first date> <price> to <last date> <price>. Lowest <price>, highest <price>.`
