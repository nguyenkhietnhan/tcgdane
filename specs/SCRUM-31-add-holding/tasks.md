# Tasks: Add a holding

## Phase 1: Foundation

- [X] T001 Holding rules (validation per data-model.md, conversion, total) in apps/web/src/lib/portfolio/holding.ts with tests in apps/web/tests/portfolio/holding.test.ts
- [X] T002 `add_holding` function (contracts/add-holding.md) in supabase/migrations/ with supabase/tests/database/add_holding.test.sql

## Phase 2: US1 to US3, add a holding

- [X] T003 [US1] Save with rate conversion and fallback without the function in apps/web/src/lib/portfolio/add.ts
- [X] T004 [US1] Server action in apps/web/src/app/cards/[id]/actions.ts with apps/web/tests/portfolio/add-holding.test.ts
- [X] T005 [US1] Form in apps/web/src/components/portfolio/AddHolding.tsx and AddHoldingForm.tsx; sign-in prompt with h2; mount in apps/web/src/app/cards/[id]/page.tsx

## Phase 3: US4, see the portfolio

- [X] T006 [US4] Paged read of holdings and latest prices in apps/web/src/lib/portfolio/holdings.ts with tests
- [X] T007 [US4] apps/web/src/app/portfolio/[id]/page.tsx and apps/web/src/components/portfolio/HoldingList.tsx with rendering tests; link names in PortfolioManager.tsx

## Phase 4: Polish

- [X] T008 Document in apps/web/CLAUDE.md
- [X] T009 Run lint, typecheck, tests and database tests

## Dependencies

T001, T002 before T003 to T005; T006 before T007. US4 needs only T001.

## Review fixes (round 1)

- [X] T010 Two-step merge must not lose copies when two adds run at once: apps/web/src/lib/portfolio/add.ts
