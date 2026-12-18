# Tasks: Item price section and chart

**Input**: [plan.md](plan.md), [spec.md](spec.md)

## Phase 1: Foundation

- [X] T001 [P] Add `apps/web/src/lib/browse/history.ts` (source choice, current price, ranges, daily series, enough history) with tests in `apps/web/tests/browse/history.test.ts`
- [X] T002 Read price points and check sources in `apps/web/src/lib/browse/card.ts`; update `apps/web/tests/browse/card.test.ts` and `card-cache.test.ts`

## Phase 2: US1 current price

- [X] T003 [US1] Show amounts in `apps/web/src/components/browse/CardDetail.tsx` and read today's rate in `apps/web/src/app/cards/[id]/page.tsx` (Sentry on failure); update `apps/web/tests/browse/CardDetail.test.tsx`

## Phase 3: US2 and US3 chart

- [X] T004 [US2] [US3] Add `apps/web/src/components/browse/PriceChart.tsx` (variant, ranges, line, summary, "not enough history") and its styles in `browse.module.css`, with tests of the first render in `apps/web/tests/browse/CardDetail.test.tsx` (switching variant and range is tested in the browser)

## Phase 4: Polish

- [X] T005 Update the Playwright specs that assert no amounts or chart (SCRUM-24 TC-004, SCRUM-26 TC-010, SCRUM-27 TC-014 and lines with amounts) in `e2e/web`
- [X] T006 Update `apps/web/CLAUDE.md` (card page) and root `CLAUDE.md`

## Review fixes (round 1)

- [X] T007 Give each chart its own radio group name with `useId` in `apps/web/src/components/browse/PriceChart.tsx`
- [X] T008 Correct T004's test file and the conversion note in `specs/SCRUM-28-item-price-chart/`
