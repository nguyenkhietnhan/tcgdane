# Tasks: Fetch the card once per request

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: User Story 1 - one read per card view (P1)

- [X] T001 [US1] Wrap `getCard` in React `cache` in `apps/web/src/lib/browse/card.ts` (keep signature and doc comment)
- [X] T002 [US1] Add `apps/web/tests/browse/card-cache.test.ts`: mock `react` `cache` with a memoizing wrapper and mock `@/lib/supabase/server`; assert one query for two calls with the same id and a second query for a different id

## Phase 2: User Story 2 - failures behave as before (P2)

- [X] T003 [US2] In the same test file, assert a rejected read rejects on both calls, and an unknown id returns null

## Phase 3: Polish

- [X] T004 Update the C-04 line in `apps/web/CLAUDE.md` to say `getCard` is wrapped in `cache`
- [X] T005 Run `npm run lint`, `npm run typecheck`, `npm test` and fix what they report
