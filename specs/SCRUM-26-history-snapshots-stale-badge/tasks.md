# Tasks: History snapshots and stale badge

## User Story 1 - last updated date (P1)

- [X] T001 [US1] Unit tests for the freshness rule and date format in `apps/web/tests/browse/freshness.test.ts`
- [X] T002 [US1] Add `apps/web/src/lib/browse/freshness.ts`
- [X] T003 [US1] Read `price_check` per variant in `apps/web/src/lib/browse/card.ts` (`checkedOn`), with mapping tests
- [X] T004 [US1] Prices section per variant in `CardDetail.tsx` and `browse.module.css`; request time in `apps/web/src/app/cards/[id]/page.tsx`

## User Stories 2 and 3 - stale badge, insufficient data (P2, P3)

- [X] T005 [US2] [US3] View tests in `apps/web/tests/browse/CardDetail.test.tsx` (badge, no data, no variants, no amounts)

## Polish

- [X] T006 Seed price rows in `e2e/web/helpers/browse-seed.ts`; update `SCRUM-24 TC-004` in `e2e/web/regression/card-detail/card-page.spec.ts`
- [X] T007 Update the card page text in `apps/web/CLAUDE.md`
- [X] T008 Run lint, type check and tests
