# Feature Specification: Local environment (LF-01)

**Feature Branch**: `tickets/SCRUM-122`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "SCRUM-122 LF-01 Local environment: Docker Postgres, dev inbox, environment variables"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start the local services (Priority: P1)

As a developer, I start an empty PostgreSQL 16 database and a local mail inbox with one command, so that I can build every feature without the host.

**Why this priority**: every later local-first story needs the database and the inbox.

**Independent Test**: on a computer with Docker and the dependencies installed, run the start command, then check that the database answers and the inbox page opens.

**Acceptance Scenarios**:

1. **Given** a fresh clone with dependencies installed, **When** the developer runs `npm run db:up`, **Then** a PostgreSQL 16 database with no application tables and a mail inbox are running, and the command returns only once both are ready.
2. **Given** the services are running, **When** the developer runs `npm run db:psql`, **Then** a SQL prompt on the local database opens.
3. **Given** the database holds a table, **When** the developer runs `npm run db:reset`, **Then** the database is empty again, also when the services were stopped before.
4. **Given** the services are running, **When** the developer runs `npm run db:down`, **Then** they stop and the data is kept.

---

### User Story 2 - See which settings are needed (Priority: P2)

As a developer, I read one example file that names every setting the local-first build will need, so that I know what to put in my own untracked settings file.

**Why this priority**: later stories read these settings; nothing reads them yet.

**Independent Test**: open the example file and check the names are there with no values.

**Acceptance Scenarios**:

1. **Given** the example settings file, **When** the developer reads it, **Then** it names the database address, app address, sign-in address, sign-in secret, Google client id and secret, mail host and port, and storage mode and address, all with empty values.

---

### User Story 3 - App home page from a fresh clone (Priority: P2)

As a developer, I reach an empty database and the app's home page with two commands.

**Acceptance Scenarios**:

1. **Given** a fresh clone with dependencies installed and no local settings file, **When** the developer runs `npm run db:up` and then `npm run dev`, **Then** the database is empty and the home page loads.

### Edge Cases

- Docker is not installed or not running: the command fails with Docker's own message and a non-zero exit.
- A default port (5432, 1025, 8025) is taken: the developer overrides it with an environment variable.
- The Supabase local stack of the current app runs at the same time: both work, and `db:reset` does not touch Supabase containers or data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A `docker-compose.yml` at the repository root MUST start PostgreSQL 16 (`postgres:16`) and a Mailpit inbox (`axllent/mailpit`), each with a health check, the database data in a named volume, and a project name distinct from the Supabase local stack's.
- **FR-002**: All published ports MUST be bound to 127.0.0.1. Host ports default to 5432 (database), 1025 (mail) and 8025 (inbox page) and MUST be overridable with environment variables.
- **FR-003**: The root `package.json` MUST have `db:up` (waits until both services are healthy), `db:down` (stops, keeps data), `db:reset` (removes only this project's database data and starts again, empty) and `db:psql`.
- **FR-004**: `apps/web/.env.example` MUST name `DATABASE_URL`, `APP_URL`, `AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `STORAGE_MODE` and `STORAGE_URL` with empty values. Comments may state non-secret local defaults. Existing names stay.
- **FR-005**: No real key or secret MUST be committed. The development database password in the compose file is a public local default.
- **FR-006**: The app home page MUST load with no local settings file.
- **FR-007**: An automated test MUST keep the compose file, the scripts and the setting names in place.
- **FR-008**: The root `CLAUDE.md` and `README.md` MUST describe the new commands.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From a fresh clone with dependencies installed, two commands give an empty database and the home page.
- **SC-002**: One command returns the database to empty.
- **SC-003**: All ten new setting names appear in the example file with no value.

## Assumptions

- Docker with Compose and Node 24 are installed. `npm ci` is a prerequisite, not one of the two commands.
- The app keeps using Supabase until the data layer story (D-02); no application code changes here.
- Migrations are added to the local database by D-01, not here.
- The new setting names may be renamed by the story that first reads them.
