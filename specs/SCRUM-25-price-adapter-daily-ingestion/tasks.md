# Tasks: Price adapter and daily ingestion

**Input**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contracts/](contracts/)

Paths are from the repository root.

## Phase 1: Foundational

- [X] T001 Move pacing, retries and `SourceError` into `apps/web/src/lib/http/paced-fetch.ts` and use it from `apps/web/src/lib/catalog/tcgdex.ts` without changing its behaviour
- [X] T002 Define `PriceSource`, `PriceRow` and `PriceGroup` in `apps/web/src/lib/prices/source.ts` (contracts/price-source.md)

## Phase 2: User Story 1 - current prices are saved every day (P1)

**Independent test**: run the job with a fake source and store; check the written rows.

- [X] T003 [P] [US1] Implement TCGCSV in `apps/web/src/lib/prices/tcgcsv.ts` (research.md) with fake-fetch tests in `apps/web/tests/prices/tcgcsv.test.ts`
- [X] T004 [P] [US1] Implement finish matching in `apps/web/src/lib/prices/match.ts` (spec FR-007, edge cases) with tests in `apps/web/tests/prices/match.test.ts`
- [X] T005 [US1] Add `ingest_prices` in a new migration under `supabase/migrations/` (contracts/database-function.md, data-model.md `price_point.market_price_usd`, `price_check.last_checked_on`)
- [X] T006 [US1] Add pgTAP tests in `supabase/tests/database/ingest_prices.test.sql`: first price, unchanged, changed, second run, corrected price, stale date, zero price, other source untouched, access
- [X] T007 [US1] Implement Supabase reads and writes in `apps/web/src/lib/prices/store.ts` (all variants read in pages, writes in batches of 1,000) with tests in `apps/web/tests/prices/store.test.ts`
- [X] T008 [US1] Implement the run and its summary in `apps/web/src/lib/prices/ingest.ts` with tests in `apps/web/tests/prices/ingest.test.ts`
- [X] T009 [US1] Add `apps/web/scripts/ingest-prices.ts`, `apps/web/src/lib/prices/cli.ts` and the `ingest:prices` script in `apps/web/package.json` and `package.json` (contracts/cli.md)
- [X] T010 [US1] Add `.github/workflows/prices.yml` (daily `schedule` and `workflow_dispatch` only) with a test of its triggers in `apps/web/tests/prices/workflow.test.ts`

## Phase 3: User Story 2 - a failed run is visible and loses nothing (P2)

**Independent test**: fail the fake source wholly or for one group; check the exit code, log and writes.

- [X] T011 [US2] Cover total failure, one failing group, a failing write batch and a run that prices nothing in `apps/web/tests/prices/ingest.test.ts`, fixing `ingest.ts` as needed
- [X] T012 [US2] Cover exit codes, missing settings by name and the log lines (no secret values) in `apps/web/tests/prices/cli.test.ts`

## Phase 4: User Story 3 - the source can be replaced (P3)

- [X] T013 [US3] Test in `apps/web/tests/prices/ingest.test.ts` that a second fake source writes under its own name through the same rules

## Phase 5: Polish

- [X] T014 [P] Document the job in `apps/web/CLAUDE.md`, root `CLAUDE.md`, `apps/web/.env.example` and `README.md` (only if its stack text changes)
- [X] T015 Run `npm run lint`, `npm run typecheck`, `npm test`, `npx supabase db start` and `npx supabase test db`

## Manual steps (owner, after merge; not tasks to tick here)

1. Apply the new migration to the hosted database.
2. Confirm the catalog is imported there.
3. Merge `dev` into `main`; then run the Prices workflow once by hand and check its log. SCRUM-25 moves to Done after that run.

## Dependencies

T001 → T003. T002 → T003, T004, T008. T005 → T006, T007. T003, T004, T007 → T008 → T009 → T010. Phases 3 to 5 follow Phase 2.

## Review fixes (round 1)

- [X] T016 Give each request a timeout in `apps/web/src/lib/http/paced-fetch.ts` and limit the total fetch time in `apps/web/src/lib/prices/ingest.ts`
- [X] T017 Read the data date again after the downloads and write nothing if it changed, in `apps/web/src/lib/prices/ingest.ts`
- [X] T018 Say in the log that "product not at source" includes variants of groups not loaded (`apps/web/src/lib/prices/cli.ts`)
