# Tasks: Price history backfill

- [X] T001 [US1] Migration `db/migrations/20261223100000_backfill_prices.sql` and `db/tests/backfill_prices.test.sql`
- [X] T002 [US1] `apps/web/src/lib/prices/backfill.ts` with `apps/web/tests/prices/backfill.test.ts`
- [X] T003 [US1] `apps/web/src/lib/prices/archive.ts` with `apps/web/tests/prices/archive.test.ts`
- [X] T004 [US1] `apps/web/scripts/backfill-prices.ts`, `backfill:prices` scripts, `.gitignore`
- [X] T005 Document in `CLAUDE.md` and `apps/web/CLAUDE.md`
- [X] T006 `npm run lint`, `typecheck`, `test`, `db:test`
- [ ] T007 [US1] Run the backfill once on the local database and check a card page's chart
