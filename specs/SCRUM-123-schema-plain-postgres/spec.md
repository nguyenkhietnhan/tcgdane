# Feature Specification: Database schema on plain PostgreSQL (D-01)

**Feature Branch**: `tickets/SCRUM-123`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "SCRUM-123 D-01 Schema on plain Postgres: migrations, roles, own users table, RLS, pgTAP green. As a collector, I want my data isolated so that nobody else can read or change it."

The requirements agreed in `planning/tickets/SCRUM-123.md` (section 9) apply. PostgreSQL, the
role names and the folder names below are constraints of the ticket, not design choices made here.

## Clarifications

### Session 2026-12-23

- Q: Does `db:up` also apply the migrations? → A: No. `db:up` only starts the services (it keeps data); `db:migrate` or `db:reset` builds the schema.
- Q: Which address does the runner use? → A: The local superuser address by default (`DATABASE_ADMIN_URL` overrides it for `db:migrate`, without the local login; `db:reset` and `db:test` stay local); `DATABASE_URL` stays the app's non-superuser address.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build the database from empty (Priority: P1)

The developer runs one command and gets the whole database on a plain PostgreSQL 16 container,
with no Supabase parts: catalog, prices, rates, collector data, access rules and database
functions.

**Why this priority**: Every later local-first story (data access, sign-in, jobs) builds on it.

**Independent Test**: Empty the local database with the reset command and check that all tables,
functions and roles exist.

**Acceptance Scenarios**:

1. **Given** a local database with any content, **When** the developer runs `db:reset`, **Then** it is emptied and every migration in `db/migrations/` is applied without error.
2. **Given** an up-to-date database, **When** the developer runs `db:migrate` again, **Then** nothing is applied and no data changes.
3. **Given** a migration that fails halfway, **When** it is applied, **Then** none of it remains and it is not recorded as applied.
4. **Given** a database already built, **When** a new migration file is added and `db:migrate` runs, **Then** only the new file is applied.

---

### User Story 2 - Each collector's data stays private (Priority: P1)

A collector reaches only their own profile, portfolios, holdings and watches. A visitor reaches
none of them and reads the catalog, prices and rates.

**Why this priority**: It is the purpose of the ticket and constitution principle VI.

**Independent Test**: Run the database tests; they act as a visitor and as two different
collectors and try to read and change each other's rows.

**Acceptance Scenarios**:

1. **Given** collectors A and B with data, **When** A is the signed-in user of a connection, **Then** A reads and changes only A's rows.
2. **Given** no signed-in user on a connection (setting missing or empty), **When** private tables are read, **Then** no private row is returned or the access is refused, with no error about the setting itself.
3. **Given** an unverified collector, **When** they try to save data, **Then** it is refused; reading their own rows works.
4. **Given** a new account, **When** it is created, **Then** it gets a profile and a default portfolio "Main".
5. **Given** an account is deleted, **When** the deletion finishes, **Then** their profile, portfolios, holdings and watches are gone and other collectors' rows are unchanged.
6. **Given** the local non-superuser login, **When** it connects without switching role, **Then** it can read no table.

---

### User Story 3 - Prove the rules with one command (Priority: P2)

The developer runs one command that checks the database rules on a plain PostgreSQL container.

**Why this priority**: Without it the isolation claim cannot be checked after later changes.

**Independent Test**: Run `db:test` on a fresh checkout and on a database that holds imported data.

**Acceptance Scenarios**:

1. **Given** a running local database, **When** the developer runs `db:test`, **Then** all database tests pass (ownership, access coverage, holdings and the rest).
2. **Given** local data in the development database, **When** `db:test` runs, **Then** that data is neither needed nor changed.
3. **Given** a test that fails, **When** `db:test` finishes, **Then** it ends with a failure status.

---

### Edge Cases

- Roles exist already (they are shared by all databases of one server): building a second database still works.
- The database is not running: the commands fail with a clear message.
- A table is added later without access rules: the access coverage test fails and names it.
- Card search for "pokemon" still finds "Pokémon", and a straight apostrophe finds a curly one.
- The old app: its `supabase/` folder is not changed, so it builds and tests as before.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `db/migrations/` MUST hold the whole schema: an adapted copy of each of the 16 files in `supabase/migrations/`, preceded by what replaces Supabase (roles, the signed-in-user function, the users table). `supabase/` MUST stay unchanged.
- **FR-002**: The project MUST have its own migration runner: applies pending files in name order, each all-or-nothing, records them, and never applies one twice. It MUST NOT need the Supabase CLI.
- **FR-003**: Users MUST be stored in `public.app_user`: a UUID id, name (optional to fill, empty by default), unique email, email-verified flag (false by default), optional image, created and updated times. No session or account tables.
- **FR-004**: The signed-in user MUST come from `app.current_user_id()`, which reads the per-connection setting `app.user_id` and returns no user when it is missing or empty. Nothing in `db/` MAY refer to Supabase's users table or sign-in function.
- **FR-005**: Roles `anon`, `authenticated` and `service_role` MUST exist and MUST NOT be able to log in. `service_role` is for server jobs and is not limited by row-level security.
- **FR-006**: Every table MUST have row-level security on, including the runner's own record table. Every table and function MUST grant only what it grants today.
- **FR-007**: On `app_user`, `anon` MUST have no access, `authenticated` MUST only read its own row, and `service_role` MUST have explicit access.
- **FR-008**: The migrations MUST create no extension other than `pg_trgm` and `pgcrypto`. Card search MUST ignore case and accents and treat a curly apostrophe as a straight one, without another extension.
- **FR-009**: Behaviour of today's rules MUST be kept: sign-up creates profile and "Main", saving needs a verified email, the default portfolio cannot be deleted, adding holdings merges as D19 says, deleting an account removes its rows.
- **FR-010**: Local set-up MUST create a login role for the app that is not a superuser, does not bypass row-level security, inherits nothing and may switch only to `anon` or `authenticated`. It MUST NOT be part of `db/migrations/`. Its password is a public development default.
- **FR-011**: Commands: `db:reset` (empty, then build everything), `db:migrate` (apply pending), `db:test` (database tests on a throwaway database). The existing `db:up`, `db:down` and `db:psql` keep working.
- **FR-012**: `db/tests/` MUST hold an adapted copy of all 16 database test files; all MUST pass. The pgTAP test tool MAY be installed in the local database image but MUST NOT be created by a migration.
- **FR-013**: The developer documentation (`CLAUDE.md`, `apps/web/.env.example`) MUST describe the new folder, commands and settings.

### Key Entities

- **User (`app_user`)**: a person with an email and a verified flag; owns a profile, portfolios and watches. Removing it removes all of them.
- **Applied migration record**: name of each applied file and when.
- **Roles**: visitor (`anon`), signed-in collector (`authenticated`), server job (`service_role`), local app login.
- Catalog, price, rate and collector entities are unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From an empty machine state (no database volume), one command produces the complete database in under 5 minutes, and under 1 minute once the image exists.
- **SC-002**: 100% of the database tests pass on the plain container, and the tests cover all 16 areas the current database tests cover.
- **SC-003**: In the tests, a collector reads or changes zero rows of another collector, and a visitor reads zero private rows.
- **SC-004**: Zero tables without row-level security; zero extensions created beyond the two allowed.
- **SC-005**: The running app and the existing hosted database behave exactly as before this change.

## Assumptions

- The app does not use the local database yet (D-02a, D-02b). Sign-in is A-01; jobs are J-01; CI on plain PostgreSQL is T-01, so the new tests run locally only and the existing Supabase `database` job stays.
- The 16 copied migrations were never applied to any database outside this work, so they can be edited now. After this ticket they are treated as applied: changes go in new files.
- While the old app is the fallback, `supabase/` is frozen; new schema work goes in `db/`.
- PRD v4 decisions M3-M5 are still Proposed; this ticket follows its own criteria and does not mark them Confirmed.
- Docker and Node.js 24 are available.
