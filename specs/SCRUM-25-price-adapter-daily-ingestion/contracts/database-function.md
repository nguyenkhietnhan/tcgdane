# Contract: `public.ingest_prices`

`ingest_prices(p_source text, p_date date, p_prices jsonb) returns jsonb`

- `p_prices`: `[{ "variant_id": 1, "price": 2.5 }, ...]`. Entries with a missing price or one that rounds to 0 or less are ignored. A repeated variant is taken once.
- Returns `{ "added": n, "changed": n, "unchanged": n, "stale": n }`.
- One call is one transaction. `security invoker`; only `service_role` may execute it.
- Rules: [data-model.md](../data-model.md).
