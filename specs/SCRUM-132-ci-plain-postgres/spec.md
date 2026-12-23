# Feature Specification: CI and browser tests on plain PostgreSQL

**Feature Branch**: `tickets/SCRUM-132` | **Created**: 2026-12-23 | **Ticket**: SCRUM-132 (T-02)

## User Scenarios & Testing

### User Story 1 - Merges are checked against the real stack (Priority: P1)

As the owner, I want CI to run on the new stack so that merges stay safe.

**Acceptance Scenarios**:

1. **Given** a pull request, **When** CI runs, **Then** the database job builds an empty PostgreSQL 16 from
   `db/migrations`, runs the pgTAP tests, the concurrent portfolio delete check and the sign-in and
   ownership tests, with no Supabase.
2. **Given** a push to `main` or a manual run, **When** the `e2e-web` job runs, **Then** it starts PostgreSQL
   and the local mail inbox, and every browser test passes with none skipped for a missing Supabase.
3. **Given** a `regression-*` branch, **When** the Regression workflow runs, **Then** the regression suite
   passes on the same services.

### User Story 2 - Browser tests are safe to run locally (Priority: P2)

1. **Given** a developer with data in the local database, **When** they run `npm run e2e`, **Then** the tests
   use their own throwaway database and the developer's data is unchanged.

### Edge Cases

- A run that fails or is interrupted leaves no state that breaks the next run.
- Tests that need "no stored exchange rate" hold on the fresh database.
- Sign-in links and redirects use the address the tests run the app on.

## Requirements

- **FR-001**: The CI database job MUST run the `db/` pgTAP tests on PostgreSQL 16 started from
  `docker-compose.yml`, the same way as `npm run db:test` locally.
- **FR-002**: The same job MUST run `npm run test:accounts` and the SCRUM-87 race check (six checks) against
  the `db/` schema.
- **FR-003**: The `e2e-web` job and the Regression workflow MUST start PostgreSQL and the mail inbox, and no
  Supabase service.
- **FR-004**: Browser tests MUST create their data and accounts in a throwaway database built from
  `db/migrations`, and remove it after the run.
- **FR-005**: Every test in `e2e/web` that used Supabase MUST run against the new stack. No assertion is
  loosened and no test is skipped or deleted to pass. Card image tests expect `/media/<image_key>`.
- **FR-006**: Behaviour that differs from what was agreed earlier is reported as an app bug.
- **FR-007**: `supabase/` stays unchanged; its tests are no longer run by CI.

## Success Criteria

- **SC-001**: Lint, type check, unit tests, database tests and browser tests are green in CI.
- **SC-002**: No CI job starts a Supabase service.
- **SC-003**: A local browser test run changes nothing in the developer's database.

## Assumptions

- "postgres:16 service container" is met by the Compose database (PostgreSQL 16 plus pgTAP).
- `e2e-web` stays off pull requests and keeps its repeated set-browsing step.

## Clarifications

### Session 2026-12-23

- No open questions: section 9 of `planning/tickets/SCRUM-132.md` settles them.
