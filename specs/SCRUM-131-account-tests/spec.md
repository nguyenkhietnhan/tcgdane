# Feature Specification: Real-database tests for sign-in and ownership

**Ticket**: SCRUM-131 (T-01) | **Created**: 2026-12-23 | **Analysis**: `planning/tickets/SCRUM-131.md`

## User story

As the owner, I want the tests green on the new stack so that I can change code safely.

### Acceptance scenarios

1. **Given** a running local database, **when** the owner runs `npm run test:accounts`, **then** sign-in and ownership are tested against it and the local data is left as it was.
2. **Given** a new collector, **when** they sign up, **then** they cannot sign in until the emailed link is opened; after that they can, and a wrong password is refused.
3. **Given** a signed-in collector, **when** their password is reset, **then** the old session ends and only the new password works.
4. **Given** two collectors, **when** the second tries to read, add to, change, rename or delete the first one's data, **then** nothing is seen or changed.
5. **Given** no database, **when** `npm test` runs, **then** the real-database tests are skipped.

### Edge cases

- A database address that is not on this computer: the tests refuse before writing anything.
- A freshly reset or empty database: the tests make what they need.

## Requirements

- **FR-001**: One command runs the real-database tests on a throwaway local database.
- **FR-002**: Sign-in is tested as in scenarios 2 and 3; the email is caught in the test.
- **FR-003**: Ownership is tested as in scenario 4.
- **FR-004**: The real-database tests refuse a database that is not on this computer.
- **FR-005**: No Vitest file fakes Supabase. Money rules (1,000 VND rounding, rate fallback, merge) stay covered.

## Success criteria

- **SC-001**: `npm test`, `npm run test:accounts` and `npm run db:test` pass locally.

## Assumptions

- Google sign-in stays covered by the existing tests with fakes. CI and Playwright are SCRUM-132.
