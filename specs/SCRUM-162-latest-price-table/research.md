# Research

## Decision: table kept by statement-level triggers

- **Rationale**: every write path (daily job through `ingest_prices`, `backfill_prices`, the host data load, seeds and test fixtures) goes through `price_point` and `price_check`, so no job code changes and nothing can be forgotten. A statement-level trigger recomputes only the variants that statement touched.
- **Alternatives**: materialized view refreshed by the job (full recompute each time, stale after other writes, the data load would need an extra step); explicit calls in the two job functions (misses the data load and fixtures); only an index or a rewritten query (still one history lookup per variant on a cold cache).

## Decision: recompute under a transaction advisory lock

Two writers at once (daily job during a backfill) could each compute from a snapshot without the other's rows. The refresh takes `pg_advisory_xact_lock` first, so the second one computes after the first commits.

## Decision: keep the printing choice in the query

One row per variant, not per card: the order of printings stays in one place (`query.ts`, matching `lib/search/price.ts`) and catalog changes need no trigger.
