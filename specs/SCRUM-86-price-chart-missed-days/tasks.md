# Tasks: Price Chart Shows Missed Days

Design: [plan.md](plan.md), [data-model.md](data-model.md), [contracts/price-run.md](contracts/price-run.md)

## Foundational

- [X] T001 Add the migration for `price_run` (`price_run.source`, `price_run.data_date` as in data-model.md) and `record_price_run` in `supabase/migrations/`
- [X] T002 Add `supabase/tests/database/price_run.test.sql` and put `price_run` in `public_read` in `supabase/tests/database/access_coverage.test.sql`

## User Story 2 - record clean runs (P1)

- [X] T003 [US2] Add `recordRun` to `apps/web/src/lib/prices/store.ts`, tolerating only `PGRST202`; tests in `apps/web/tests/prices/store.test.ts`
- [X] T004 [US2] Call it after a run with no failure in `apps/web/src/lib/prices/ingest.ts`; tests in `apps/web/tests/prices/ingest.test.ts`

## User Story 1 - break the line (P1)

- [X] T005 [US1] Add `checked` and `checkedDays` to `apps/web/src/lib/browse/history.ts`; tests in `apps/web/tests/browse/history.test.ts`
- [X] T006 [US1] Read `price_run` in `apps/web/src/lib/browse/card.ts`, tolerating only `PGRST205`; tests in `apps/web/tests/browse/card.test.ts`
- [X] T007 [US1] Draw segments and dots and write the summary in `apps/web/src/components/browse/PriceChart.tsx`

## Polish

- [X] T008 Describe the behaviour in `apps/web/CLAUDE.md` and the table in `specs/SCRUM-14-database-schema-v1/contracts/data-access.md`
- [X] T009 Run lint, typecheck, unit tests and database tests

## Manual (owner, after the merge)

- [ ] T010 Apply the migration to the hosted database

## Phase 2: Convergence

- [X] T011 Test in `apps/web/tests/browse/card.test.ts` that recorded runs reach the price, and that only `PGRST205` is tolerated, per T006 and FR-007 (partial)
