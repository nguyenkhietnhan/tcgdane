# Implementation Plan: Rebuild one variant's price history

**Branch**: `tickets/SCRUM-148` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

Add a database function that replaces one variant's points of one source in one transaction, a run that reads every archived day for that variant and calls it once, and a `--variant=<id>` option of the backfill command.

## Technical Context

**Language/Version**: TypeScript on Node.js 24; SQL on PostgreSQL 16

**Primary Dependencies**: existing price archive, matching and jobs connection; no new ones

**Storage**: `price_point`, `price_check`; `latest_price` follows by its triggers

**Testing**: Vitest for the run and the arguments, pgTAP for the function

**Constraints**: all days read before anything is removed; TCGCSV archives are downloaded once and paced, as now

**Scale/Scope**: about a thousand archive days, one variant

## Constitution Check

- Tests cover money data changes: pass (pgTAP, Vitest).
- Every price point keeps its source; only the named source is replaced: pass.
- No new table, so no new access rules; the function is executable by `service_role` only: pass.
- Migrations are added, never edited: pass.
- No new paid service or dependency: pass.

Post-design: unchanged, pass.

## Design

**Database** (`db/migrations/20261226100000_rebuild_price_history.sql`): `rebuild_price_history(p_source text, p_variant_id bigint, p_prices jsonb) returns integer`, `p_prices` = `[{ date, price }]`. Deletes the variant's points of the source; inserts, oldest first, a point where the price (rounded to cents, above 0) differs from the previous priced day; sets `price_check.last_checked_on` to the last priced day, or deletes the row when there is none; returns the points written. `price_run` is not touched.

**Run** (`apps/web/src/lib/prices/backfill.ts`): `rebuildVariant` finds the variant among the price job's variants (refuses unknown or without product ID before any download), reads each day, stops at the first failure, refuses a run with no archive at all, then calls the function once.

**Command**: argument parsing moves to `src/lib/prices/cli.ts` (`parseBackfillArgs`) so it can be tested; `--variant=<id>` and `--to=` are exclusive. Exit status as now: 0, 1, 2.

**Docs**: the manual cleanup sentence in `apps/web/CLAUDE.md` becomes the command.

No research, data-model or contract files: there are no unknowns, no new entities and one command option, all stated above.

## Validation

`npm test`, `npm run db:test`, `npm run lint`, `npm run typecheck`. On the local full history, rebuild one variant after copying the database state of its points, and compare before and after (they must be equal when the product ID did not change).
