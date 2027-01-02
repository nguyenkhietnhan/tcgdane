# SCRUM-128: Data jobs on the local database - Test Cases

- **Source:** specs/SCRUM-128-jobs-local-database/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 2, P2: 2, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The three jobs fill the database | P1 | US1, FR-001 | none |
| TC-002 | Prices keep their source | P1 | FR-003 | none |
| TC-003 | A second run changes nothing | P2 | US2, FR-004 | none |
| TC-004 | A missing setting stops the job | P2 | FR-002 | none |

## Test cases

### TC-001: The three jobs fill the database

- **Priority:** P1
- **Labels:** none
- **Label reason:** runs command-line jobs, not the browser
- **Source:** US1, FR-001
- **Objective:** The jobs write through their own login.
- **Preconditions:** empty local database; `JOB_DATABASE_URL` set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import two sets | `--set` twice | Summary with added sets and cards, exit 0 |
| 2 | Run the price job | N/A | Summary with priced variants, exit 0 |
| 3 | Run the rate job | N/A | Rates added, exit 0 |

**Expected Result (overall):** Sets, cards, prices and rates are in the database.

### TC-002: Prices keep their source

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks database rows
- **Source:** FR-003
- **Objective:** No price without a source.
- **Preconditions:** TC-001 done

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Count prices by source | N/A | Every row has a source |

**Expected Result (overall):** All prices name their source.

### TC-003: A second run changes nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** command line
- **Source:** US2, FR-004
- **Objective:** Jobs can be repeated.
- **Preconditions:** TC-001 done

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the same sets again | N/A | Nothing added |
| 2 | Run the rate job again | N/A | Nothing added |

**Expected Result (overall):** No duplicate rows.

### TC-004: A missing setting stops the job

- **Priority:** P2
- **Labels:** none
- **Label reason:** command line
- **Source:** FR-002
- **Objective:** No write without an explicit target.
- **Preconditions:** `JOB_DATABASE_URL` unset

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run each job | N/A | Names the setting, exit 2 |

**Expected Result (overall):** Nothing is written.

## Not covered or unclear

- FR-003's 48-hour mark is existing behaviour with its own Vitest tests.
