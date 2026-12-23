# Feature Specification: Data jobs on the app's own database (SCRUM-128, J-01)

**Created**: 2026-12-23. **Status**: Ready. **Source**: Jira SCRUM-128, `planning/tickets/SCRUM-128.md` (section 9 is binding).

## User scenarios

1. **Fill the database (P1).** The owner runs the catalog, price and rate commands and the pages show sets, cards, prices and VND amounts from them.
2. **Repeat safely (P2).** Running a job again the same day changes nothing that is already right.

## Requirements

- **FR-001** `import:catalog`, `ingest:prices` and `ingest:fx` write to PostgreSQL directly as `service_role`, using `JOB_DATABASE_URL`.
- **FR-002** Without the setting a job exits 2 and names it. There is no default and no Supabase fallback.
- **FR-003** Every price keeps its source; a price older than 48 hours is shown as stale (already so).
- **FR-004** Import, price and rate rules, summaries and exit codes do not change. A stored rate is never changed.
- **FR-005** No setting value or password appears in a job's output.
- **FR-006** The local job login can switch to `service_role` and nothing else.
- **FR-007** Scripts keep relative `.ts` imports.

## Success criteria

- **SC-001** After the three jobs on an empty local database, sets, cards, prices and rates are there, each price with its source.
- **SC-002** `lint`, `typecheck`, `test`, `db:test` and `build` pass.

## Assumptions

The hosted login and secret come at deploy. `main` keeps its own workflow and writers.

## Clarifications

### Session 2026-12-23
- Q: How much is imported in the check? A: Two sets (gate).
