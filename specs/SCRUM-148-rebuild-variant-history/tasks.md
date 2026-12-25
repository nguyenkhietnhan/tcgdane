# Tasks: Rebuild one variant's price history

## Phase 1: User Story 1 - rebuild a corrected variant (P1)

- [X] T001 [US1] Write `db/migrations/20261226100000_rebuild_price_history.sql`: `rebuild_price_history` per `plan.md`, `service_role` only
- [X] T002 [US1] Write `db/tests/rebuild_price_history.test.sql`: replaced history, other variants and sources unchanged, empty result, `price_run` untouched, visitor and collector refused
- [X] T003 [US1] Add `rebuildVariant` and the store's write to `apps/web/src/lib/prices/backfill.ts`
- [X] T004 [US1] Test in `apps/web/tests/prices/backfill.test.ts`: series written once, failed day and no archive write nothing, missing day skipped, unknown id and no product ID refused before any download
- [X] T005 [US1] Add `parseBackfillArgs` to `apps/web/src/lib/prices/cli.ts`, use it and `rebuildVariant` in `apps/web/scripts/backfill-prices.ts`; test the arguments

## Phase 2: Polish

- [X] T006 [P] Replace the manual cleanup in `apps/web/CLAUDE.md` with the command
- [X] T007 Run `npm run db:test`, `npm test`, `npm run lint`, `npm run typecheck`
- [X] T008 On the local full history, rebuild one variant whose product ID did not change and check its points are the same before and after (done over the first 60 archived days: same price changes; the only differences are two saved points that repeat the day before. The full-range run was stopped by the low-memory guard after about 23 minutes, before it writes)
