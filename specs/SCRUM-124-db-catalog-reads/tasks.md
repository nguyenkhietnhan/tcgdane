# Tasks: D-02a

## Phase 1: Foundation

- [X] T001 `apps/web/src/lib/db/index.ts`: pool and `readAsVisitor`

## Phase 2: US1 browse and search

- [X] T002 [US1] `src/lib/browse/queries.ts` and `card.ts`
- [X] T003 [US1] `src/lib/fx/rate.ts`; move the Supabase version to `rate-supabase.ts` for holding code
- [X] T004 [US1] `src/lib/search/row-prices.ts`, `src/app/api/search/route.ts`, `src/app/cards/[id]/page.tsx`

## Phase 3: US2 no wrong write

- [X] T005 [US2] `src/components/portfolio/AddHolding.tsx`

## Phase 4: US3 speed

- [X] T006 [US3] `scripts/db-seed.ts` (`db:seed`)
- [X] T007 [US3] `scripts/time-search.ts` on PostgreSQL; p95 212 ms on 20,000 test cards, no search change needed

## Phase 5: Polish

- [X] T008 Rewrite the affected tests
- [X] T009 Docs: `CLAUDE.md`, `apps/web/CLAUDE.md`, `.env.example`, `README.md`
- [X] T010 Lint, type check, tests, build without `DATABASE_URL`, try the pages

## Review fixes (round 1)

- [X] T011 `components/portfolio/HoldingItems.tsx`: no card link until SCRUM-125
- [X] T012 `lib/db/index.ts`: statement timeout and client error listener
- [X] T013 Docs: `CLAUDE.md` Architecture, `apps/web/CLAUDE.md` card page
- [X] T014 `scripts/db-seed.ts`: refuse a database that already has a catalog
