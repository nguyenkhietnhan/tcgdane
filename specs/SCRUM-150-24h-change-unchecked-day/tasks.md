# Tasks: No "24h change" across unchecked days

## Phase 1: User Story 1 (P1)

- [X] T001 [US1] Add `previousUsd` to `apps/web/src/lib/browse/history.ts` with tests in `apps/web/tests`
- [X] T002 [US1] Use it in `apps/web/src/lib/search/price.ts` and `apps/web/src/components/browse/CardView.tsx`
- [X] T003 [US1] Read `price_run` in `apps/web/src/lib/search/row-prices.ts` and pass the runs to the offer, with tests

## Phase 2: Polish

- [X] T004 [P] Update `apps/web/CLAUDE.md`
- [X] T005 Run `npm test`, `npm run lint`, `npm run typecheck`
- [X] T006 On the local database, read one page of offers (the new query runs as a visitor). The full backfill leaves no unchecked day on the cards read, so the dash itself is covered by the tests only

## Review fixes (round 1)

- [X] T007 Expect the dash in `e2e/web/tickets/SCRUM-86/TC-015_search-unchanged.spec.ts`, and give the seeded search cards their own source in `e2e/web/helpers/search-price.ts`
