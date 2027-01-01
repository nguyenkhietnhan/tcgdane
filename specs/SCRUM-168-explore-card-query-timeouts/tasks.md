# Tasks: SCRUM-168

- [X] T001 [P] `db/tests/query_speed.test.sql`: both names follow insert and rename; visitors read them; the primary key of `price_point` includes the price and still rejects a duplicate
- [X] T002 [P] `apps/web/tests/explore.test.ts`: the Explore query compares the stored name and never calls `search_text` on a name
- [X] T003 [US1] `db/migrations/20270101000000_search_name.sql`: generated columns, `search_cards` uses them, analyze
- [X] T004 [US1] `apps/web/src/lib/explore/query.ts`: compare `p.search_name`
- [X] T005 [US2] `db/migrations/20270101000100_price_point_covering_key.sql`: swap in the covering primary key
- [X] T006 `apps/web/CLAUDE.md`: note the stored names and the covering key
- [X] T007 Apply to the local database, compare results and measure (research.md "After"), run `npm run db:test`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run time:search`

## Review fixes (round 1)

- [X] T008 Migration: vacuum `price_point` after new points; pgTAP test
- [X] T009 `planning/vibehost-deploy-steps.md`: free disk, order, one-off vacuum
