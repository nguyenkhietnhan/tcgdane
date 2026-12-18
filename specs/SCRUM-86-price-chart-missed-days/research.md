# Research

- **Decision**: record clean runs in their own table. **Why**: `price_check` keeps only the latest date. **Rejected**: inferring gaps from `price_point` dates (a guess); recording inside `ingest_prices` (runs once per batch, so a partly failed run would count).
- **Decision**: tolerate only PostgREST `PGRST205` (table not found) and `PGRST202` (function not found). **Why**: the code must work before the migration is applied without hiding other errors.
- **Decision**: a separate `checkedDays` function. **Why**: search rows share `dailySeries` and must not change.
- **Row limit**: dates are read newest first, so a server row limit (1,000, about 2.7 years) only drops dates older than any range of a current price.
