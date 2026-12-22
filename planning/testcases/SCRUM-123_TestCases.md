# SCRUM-123: Database schema on plain PostgreSQL (D-01) - Test Cases

- **Source:** specs/SCRUM-123-schema-plain-postgres/spec.md
- **Generated:** 2026-12-23
- **Total:** 18 test cases (P1: 8, P2: 5, P3: 5)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | db:reset builds the whole database from empty | P1 | AC: US1-1, FR-001 | none |
| TC-002 | A collector reaches only their own rows | P1 | AC: US2-1, FR-009 | none |
| TC-003 | No signed-in user sees no private row | P1 | AC: US2-2, FR-004 | none |
| TC-004 | The app login can read nothing without switching role | P1 | AC: US2-6, FR-010 | none |
| TC-005 | db:test passes on the plain container | P1 | AC: US3-1, FR-012 | none |
| TC-006 | Unverified collectors cannot save | P1 | AC: US2-3 | none |
| TC-007 | A new account gets a profile and Main | P1 | AC: US2-4 | none |
| TC-008 | Deleting an account removes only its rows | P1 | AC: US2-5 | none |
| TC-009 | Running db:migrate again changes nothing | P2 | AC: US1-2 | none |
| TC-010 | A failing migration leaves nothing behind | P2 | AC: US1-3 | none |
| TC-011 | Only a new migration is applied | P2 | AC: US1-4 | none |
| TC-012 | db:test leaves local data alone | P2 | AC: US3-2 | none |
| TC-013 | db:test fails when a test fails | P2 | AC: US3-3 | none |
| TC-014 | Roles that already exist do not stop a second build | P3 | Edge case: roles exist | none |
| TC-015 | Commands fail clearly when the database is stopped | P3 | Edge case: database not running | none |
| TC-016 | A table without access rules is caught | P3 | Edge case: table without rules | none |
| TC-017 | Search ignores accents and curly apostrophes | P3 | Edge case: search, FR-008 | none |
| TC-018 | The old app is unchanged | P3 | Edge case: old app, SC-005 | none |

## Test cases

### TC-001: db:reset builds the whole database from empty

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US1-1, FR-001
- **Objective:** Verify that: db:reset builds the whole database from empty.
- **Preconditions:** Local services running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:reset` | N/A | Ends without error; all tables, functions and roles exist |

**Expected Result (overall):** Ends without error; all tables, functions and roles exist.

### TC-002: A collector reaches only their own rows

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-1, FR-009
- **Objective:** Verify that: a collector reaches only their own rows.
- **Preconditions:** Two collectors with data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Act as A, read and change B's rows | N/A | No row of B is returned or changed |

**Expected Result (overall):** No row of B is returned or changed.

### TC-003: No signed-in user sees no private row

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-2, FR-004
- **Objective:** Verify that: no signed-in user sees no private row.
- **Preconditions:** Private data exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read private tables with `app.user_id` missing, then empty | N/A | No private row or refused; no error about the setting |

**Expected Result (overall):** No private row or refused; no error about the setting.

### TC-004: The app login can read nothing without switching role

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-6, FR-010
- **Objective:** Verify that: the app login can read nothing without switching role.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Connect as the app login and select from a table | N/A | Permission refused |

**Expected Result (overall):** Permission refused.

### TC-005: db:test passes on the plain container

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US3-1, FR-012
- **Objective:** Verify that: db:test passes on the plain container.
- **Preconditions:** Local services running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:test` | N/A | All 16 test files pass |

**Expected Result (overall):** All 16 test files pass.

### TC-006: Unverified collectors cannot save

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-3
- **Objective:** Verify that: unverified collectors cannot save.
- **Preconditions:** Unverified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a portfolio; read own rows | N/A | Saving refused; reading works |

**Expected Result (overall):** Saving refused; reading works.

### TC-007: A new account gets a profile and Main

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-4
- **Objective:** Verify that: a new account gets a profile and Main.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Insert a user | N/A | One profile and one default portfolio Main |

**Expected Result (overall):** One profile and one default portfolio Main.

### TC-008: Deleting an account removes only its rows

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US2-5
- **Objective:** Verify that: deleting an account removes only its rows.
- **Preconditions:** Two accounts with data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete one user | N/A | Its rows are gone; the other's are unchanged |

**Expected Result (overall):** Its rows are gone; the other's are unchanged.

### TC-009: Running db:migrate again changes nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US1-2
- **Objective:** Verify that: running db:migrate again changes nothing.
- **Preconditions:** Up-to-date database

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:migrate` | N/A | Nothing applied; data unchanged |

**Expected Result (overall):** Nothing applied; data unchanged.

### TC-010: A failing migration leaves nothing behind

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US1-3
- **Objective:** Verify that: a failing migration leaves nothing behind.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Apply a file that fails halfway | N/A | None of it remains; not recorded |

**Expected Result (overall):** None of it remains; not recorded.

### TC-011: Only a new migration is applied

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US1-4
- **Objective:** Verify that: only a new migration is applied.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a file, run `npm run db:migrate` | N/A | Only that file is applied |

**Expected Result (overall):** Only that file is applied.

### TC-012: db:test leaves local data alone

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US3-2
- **Objective:** Verify that: db:test leaves local data alone.
- **Preconditions:** Row added to the local database

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:test` | N/A | Tests pass; the row is still there |

**Expected Result (overall):** Tests pass; the row is still there.

### TC-013: db:test fails when a test fails

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** AC: US3-3
- **Objective:** Verify that: db:test fails when a test fails.
- **Preconditions:** A test made to fail temporarily

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:test` | N/A | Ends with a failure status |

**Expected Result (overall):** Ends with a failure status.

### TC-014: Roles that already exist do not stop a second build

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** Edge case: roles exist
- **Objective:** Verify that: roles that already exist do not stop a second build.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Build a second database on the same server | N/A | Succeeds |

**Expected Result (overall):** Succeeds.

### TC-015: Commands fail clearly when the database is stopped

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** Edge case: database not running
- **Objective:** Verify that: commands fail clearly when the database is stopped.
- **Preconditions:** Services stopped

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | `npm run db:migrate` | N/A | A clear message and a failure status |

**Expected Result (overall):** A clear message and a failure status.

### TC-016: A table without access rules is caught

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** Edge case: table without rules
- **Objective:** Verify that: a table without access rules is caught.
- **Preconditions:** Database built

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a table without rules and run the access coverage test | N/A | The test fails and names the table |

**Expected Result (overall):** The test fails and names the table.

### TC-017: Search ignores accents and curly apostrophes

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** Edge case: search, FR-008
- **Objective:** Verify that: search ignores accents and curly apostrophes.
- **Preconditions:** Cards with é and ’ in names

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search without the accent and with ' | N/A | Both cards are found |

**Expected Result (overall):** Both cards are found.

### TC-018: The old app is unchanged

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: command line and database checks, no browser; regression: the database tests and Vitest hold these checks, not the browser suite
- **Source:** Edge case: old app, SC-005
- **Objective:** Verify that: the old app is unchanged.
- **Preconditions:** Branch checked out

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compare `supabase/` with `dev` | N/A | No difference |

**Expected Result (overall):** No difference.

---

## Not covered or unclear

- SC-001 (build times of 5 minutes and 1 minute): depends on the machine; timed once by hand, not a case.
- FR-013 (documentation): checked in code review.
