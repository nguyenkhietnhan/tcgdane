# Tasks: Manual price override

## Phase 1: Money rules (US1, US2)

- [X] T001 [US1] Read `override_*` into `Holding.override` in `apps/web/src/lib/portfolio/holdings.ts`
- [X] T002 [US1] Use the override in value, total, gain/loss in `apps/web/src/lib/portfolio/value.ts`; not unpriced in `marketTotal` (`holding.ts`)
- [X] T003 [US2] Parse price and price currency in `parseEdit` in `apps/web/src/lib/portfolio/holding.ts`
- [X] T004 [US2] Add override to `Shown`, `Edit` and the filters in `apps/web/src/lib/portfolio/change.ts`

## Phase 2: Action and UI

- [X] T005 [US2] Save, keep or clear the override in `apps/web/src/app/portfolio/[id]/actions.ts`
- [X] T006 [US1] Price fields in the edit form and the "Manual price" mark in `apps/web/src/components/portfolio/HoldingItems.tsx` (and `HoldingList.tsx` if needed)

## Phase 3: Tests and docs

- [X] T007 Vitest tests for value, parsing, filters, action and list in `apps/web/tests/portfolio/`
- [X] T008 Describe the feature in `apps/web/CLAUDE.md`
- [X] T009 Run lint, typecheck and `npm test`

Order: T001 before T002; T003 and T004 before T005; T006 after T005.
