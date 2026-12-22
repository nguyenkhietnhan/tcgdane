# Research

- **Build safety**: without cookies a page could be prerendered and query at build time. The helper awaits `connection()` before every read.
- **Types**: the pool turns `bigint` and `numeric` into numbers and keeps `date` as text, as the Supabase API did. Type parsers are set on the pool only.
- **Role**: each read is one transaction with `set local role anon`.
- **Card**: one SQL statement building the nested rows as JSON, then one for price runs.
- **Row prices**: a lateral join reads the two newest points per variant and source.
