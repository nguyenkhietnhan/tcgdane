# Tasks: Local acceptance run

- [X] T001 Make the clean clone, record the commit, set the isolated ports and `.env.local`, note the developer database row counts (FR-001, FR-002)
- [X] T002 `npm ci`, lint, type check, unit tests, build (FR-003)
- [X] T003 `db:reset`, database tests, ownership tests (FR-003)
- [ ] T004 Catalog import, price sync, exchange rates, image copy (FR-004). Image copy skipped by the owner 2026-12-24; the rest done
- [ ] T005 Copy price archives in, run the history backfill to the latest day, copy new archives back (FR-004, FR-005). Finishing the backfill skipped by the owner 2026-12-24; archives copied back
- [X] T006 Search timing on the imported catalog (FR-008)
- [X] T007 Timed sign-up to card value (FR-006)
- [X] T008 L1-L15 walk-through at 360px and 1440px (FR-007)
- [X] T009 Full regression suite (FR-009)
- [X] T010 Dump, restore into a new server, compare counts and access rules (FR-010)
- [X] T011 Write the record, check the developer database is unchanged, stop the run's containers (FR-011, FR-012)
