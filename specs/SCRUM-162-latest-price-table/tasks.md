# Tasks: Latest price table

## Phase 1: Foundational

- [X] T001 Write `db/migrations/20261226000000_latest_price.sql`: table per `data-model.md` (`latest_price.variant_id`, `latest_price.source`, `latest_price.market_price_usd`), access rules, refresh function with advisory lock, triggers on `price_point` and `price_check` (insert, update, delete, truncate), initial fill
- [X] T002 Add `latest_price` to `public_read` in `db/tests/access_coverage.test.sql`

## Phase 2: User Story 1 - price pages load (P1)

- [X] T003 [US1] Make `PRICED` in `apps/web/src/lib/explore/query.ts` read `latest_price`
- [X] T004 [US1] Test in `apps/web/tests/explore.test.ts` that the query does not read the price history

## Phase 3: User Story 2 - prices stay current (P1)

- [X] T005 [US2] Write `db/tests/latest_price.test.sql`: ingest, correction, older day, newer source, tie, source without a point, deletes, access

## Phase 4: Polish

- [X] T006 [P] Describe the table in `apps/web/CLAUDE.md` (Explore) and the deploy order in `planning/vibehost-deploy-steps.md`
- [X] T007 Run `npm run db:test`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run test:accounts`
- [X] T008 On the local full history: compare old and new priced results, `explain analyze` both, `npm run time:search` (see `quickstart.md`)
