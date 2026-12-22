# SCRUM-122: Local environment (LF-01) - Test Cases

- **Source:** specs/SCRUM-122-local-environment/spec.md
- **Generated:** 2026-12-23
- **Total:** 8 test cases (P1: 3, P2: 2, P3: 3)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | One command starts an empty database and the inbox | P1 | US1-1 | none |
| TC-002 | Reset returns the database to empty | P1 | US1-3 | none |
| TC-003 | Two commands give an empty database and the home page | P1 | US3-1 | none |
| TC-004 | SQL prompt and stop keep the data | P2 | US1-2, US1-4 | none |
| TC-005 | Example file names the settings with no values | P2 | US2-1 | none |
| TC-006 | Docker not running | P3 | Edge case | none |
| TC-007 | A taken port can be overridden | P3 | Edge case | none |
| TC-008 | Supabase local stack is not touched | P3 | Edge case | none |

## Test cases

### TC-001: One command starts an empty database and the inbox

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a command line, not a browser flow; regression: not a browser test.
- **Source:** US1-1
- **Objective:** Verify `db:up` starts PostgreSQL 16 and the inbox and returns when both are ready.
- **Preconditions:** Docker running; dependencies installed; services never started or removed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the start command | `npm run db:up` | It returns with exit code 0 and both services are healthy |
| 2 | Ask the database for its version and table count | `npm run db:psql -- -c "select version()"`, then `-c "\dt"` | PostgreSQL 16; no tables |
| 3 | Open the inbox page | `http://localhost:8025` | The Mailpit page loads |

**Expected Result (overall):** An empty PostgreSQL 16 database and a mail inbox are running.

### TC-002: Reset returns the database to empty

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a command line; regression: not a browser test.
- **Source:** US1-3
- **Objective:** Verify `db:reset` empties the database, also from a stopped state.
- **Preconditions:** Services running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Create a table | `npm run db:psql -- -c "create table t(id int)"` | The table is created |
| 2 | Reset | `npm run db:reset` | Exit code 0 |
| 3 | List tables | `npm run db:psql -- -c "\dt"` | No tables |
| 4 | Create the table again, stop the services, reset | `db:down`, `db:reset` | Exit code 0; no tables |

**Expected Result (overall):** After a reset the database is empty.

### TC-003: Two commands give an empty database and the home page

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: depends on a fresh clone and a command line; regression: one-off setup check.
- **Source:** US3-1
- **Objective:** Verify the two-command start from a fresh clone.
- **Preconditions:** Fresh clone, `npm ci` done, no `apps/web/.env.local`, Docker running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start the services | `npm run db:up` | Both healthy |
| 2 | Start the app | `npm run dev` | The server starts |
| 3 | Open the home page | `http://localhost:3000` | The home page loads |

**Expected Result (overall):** The database is empty and the home page loads.

### TC-004: SQL prompt and stop keep the data

- **Priority:** P2
- **Labels:** none
- **Label reason:** command line only.
- **Source:** US1-2, US1-4
- **Objective:** Verify `db:psql` opens a prompt and `db:down` keeps the data.
- **Preconditions:** Services running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the prompt | `npm run db:psql` | A SQL prompt on the local database |
| 2 | Create a table and quit | `create table keep(id int);` `\q` | The table is created |
| 3 | Stop and start the services | `db:down`, `db:up` | Both stop, then both are healthy |
| 4 | List tables | `\dt` | `keep` is still there |

**Expected Result (overall):** The prompt opens and stopping keeps the data.

### TC-005: Example file names the settings with no values

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a file check, covered by Vitest.
- **Source:** US2-1
- **Objective:** Verify the example file lists the new names, empty.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `apps/web/.env.example` | DATABASE_URL, APP_URL, AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, MAIL_HOST, MAIL_PORT, STORAGE_MODE, STORAGE_URL | Each name is there with an empty value |

**Expected Result (overall):** All ten names are listed with no value.

### TC-006: Docker not running

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs Docker stopped.
- **Source:** Edge case: Docker is not installed or not running
- **Objective:** Verify the command fails visibly.
- **Preconditions:** Docker stopped.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the start command | `npm run db:up` | Docker's own message and a non-zero exit |

**Expected Result (overall):** The failure is visible.

### TC-007: A taken port can be overridden

- **Priority:** P3
- **Labels:** none
- **Label reason:** command line only.
- **Source:** Edge case: a default port is taken
- **Objective:** Verify a host port can be changed with an environment variable.
- **Preconditions:** Services stopped.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the database port and start | `TCGDANE_DB_PORT=55432`, `npm run db:up` | Both healthy; the database is published on 127.0.0.1:55432 |

**Expected Result (overall):** The override moves the published port.

### TC-008: Supabase local stack is not touched

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs both Docker stacks.
- **Source:** Edge case: the Supabase local stack runs at the same time
- **Objective:** Verify both stacks work and reset leaves Supabase alone.
- **Preconditions:** Supabase local stack running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start and reset the new services | `db:up`, `db:reset` | Both succeed |
| 2 | List containers | `docker ps` | The Supabase containers are still running and were not recreated |

**Expected Result (overall):** The two stacks are independent.

---

## Not covered or unclear

- None
