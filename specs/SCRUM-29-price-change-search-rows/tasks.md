# Tasks: Price and change in search rows

Tests are required (constitution V).

## Phase 1: Foundational

- [X] T001 Pure rules in `apps/web/src/lib/search/price.ts` (variant order per data-model.md `RowPrice`, previous price, change amount and percent) with tests in `apps/web/tests/search/price.test.ts`

## Phase 2: User Story 1 - price and movement (P1)

- [X] T002 [US1] Two-read price loader in `apps/web/src/lib/search/row-prices.ts` (research.md)
- [X] T003 [US1] Add `price`, `currency`, `vndRate` to `apps/web/src/app/api/search/route.ts` per contracts/search-api.md, failures leave dashes and go to Sentry, with tests in `apps/web/tests/search/route.test.ts`
- [X] T004 [US1] Show finish, price and change in `apps/web/src/components/search/SearchPanel.tsx` and `search.module.css`, with tests in `apps/web/tests/search/search-box.test.tsx`

## Phase 3: User Story 2 - chosen currency (P2)

- [X] T005 [US2] VND formatting and converted note in the panel; `SearchBox.tsx` passes currency and rate and searches again on focus, with tests

## Phase 4: Polish

- [X] T006 Time `GET /api/search` with prices on a local database (SC-003) and note the result in the pull request
- [X] T007 Update the search and card price notes in `apps/web/CLAUDE.md`

## Review fixes (round 1)

- [X] T008 Keep shown results when a repeat search for the same text fails (`apps/web/src/components/search/SearchBox.tsx`)
- [X] T009 Send the database code and message with a failed price read (`apps/web/src/app/api/search/route.ts`)
- [X] T010 Keep name and set readable beside a long VND change on a narrow screen (`apps/web/src/components/search/search.module.css`)
