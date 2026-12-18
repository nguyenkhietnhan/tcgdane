# Tasks: Edit and remove holding

Paths are from `apps/web/`. Design: [plan.md](./plan.md), [contract](./contracts/holding-actions.md).

## Phase 1: Foundational

- [X] T001 Share quantity and cost parsing and add `parseEdit` in `src/lib/portfolio/holding.ts`, with tests in `tests/portfolio/holding.test.ts`
- [X] T002 Read `cost_currency` with each holding in `src/lib/portfolio/holdings.ts` and update `tests/portfolio/holdings.test.tsx`

## Phase 2: User Story 1 - Correct a holding

- [X] T003 [US1] Conditional update in `src/lib/portfolio/change.ts` (data-model.md `holding.quantity`, `holding.condition`, `holding.cost_usd`, `holding.cost_vnd`, `holding.cost_currency`), with tests in `tests/portfolio/holding-actions.test.ts`
- [X] T004 [US1] Action `editHolding` in `src/app/portfolio/[id]/actions.ts`, with tests in `tests/portfolio/holding-actions.test.ts`
- [X] T005 [US1] Edit form in `src/components/portfolio/HoldingItems.tsx`, used by `HoldingList.tsx`

## Phase 3: User Story 2 - Remove a holding

- [X] T006 [US2] Conditional delete in `src/lib/portfolio/change.ts` and action `removeHolding`, with tests
- [X] T007 [US2] Remove with one confirmation in `src/components/portfolio/HoldingItems.tsx`

## Phase 4: Polish

- [X] T008 Describe the feature in `CLAUDE.md`; run lint, typecheck and tests

## Review fixes (round 1)

- [X] T009 Write `condition` only when it changed, in `src/app/portfolio/[id]/actions.ts`, with a test
- [X] T010 Verify-email message that fits a change, in `src/lib/portfolio/holding.ts`
