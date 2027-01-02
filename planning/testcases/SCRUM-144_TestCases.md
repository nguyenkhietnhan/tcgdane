# SCRUM-144: Q-01 Local acceptance run on a clean checkout - Test Cases

- **Source:** specs/SCRUM-144-local-acceptance-run/spec.md
- **Generated:** 2026-12-23
- **Total:** 11 test cases (P1: 5, P2: 4, P3: 2)
- **Labels:** automation: 1, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign up through the inbox, add a card and see its value in under 2 minutes | P1 | US1-AS3, AC (FR-006) | automation, regression |
| TC-002 | Quality checks pass on a clean checkout | P1 | US1-AS1, FR-003 | none |
| TC-003 | Data jobs and history backfill fill an empty database | P1 | US1-AS2, FR-004, FR-005 | none |
| TC-004 | Developer database is not touched | P1 | FR-001 | none |
| TC-005 | Full regression suite passes | P1 | US3-AS1, FR-009 | none |
| TC-006 | Every launch feature works at 360px and 1440px | P2 | US2-AS1, FR-007 | none |
| TC-007 | Search p95 is under 500 ms | P2 | US2-AS2, FR-008 | none |
| TC-008 | A dump restores into an empty server | P2 | US3-AS2, FR-010 | none |
| TC-009 | The record states results, commit and overall verdict | P2 | FR-002, FR-011, FR-012 | none |
| TC-010 | A failed check is recorded and ticketed | P3 | Edge case: a check fails | none |
| TC-011 | Interrupted or unavailable steps are retried without breaking pacing | P3 | Edge case: source down; history job stops | none |

## Test cases

### TC-001: Sign up through the inbox, add a card and see its value in under 2 minutes

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser flow with a fixed local inbox; the existing regression suite already exercises it; regression: a browser flow of the main path; timing limit is stated
- **Regression folder:** regression/sign-up
- **Source:** US1-AS3, AC (FR-006)
- **Objective:** A new visitor reaches a card's value quickly.
- **Preconditions:** Empty database filled by the jobs; inbox running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page and start a timer | N/A | Page loads |
| 2 | Sign up | a new example.com address | Verification email arrives in the inbox |
| 3 | Open the link in the email | N/A | Signed in |
| 4 | Open a priced card and add it | quantity 1 | Holding saved |
| 5 | Open the portfolio | N/A | Value shown, under 120 seconds since step 1 |

**Expected Result (overall):** A new visitor reaches a card's value quickly.

### TC-002: Quality checks pass on a clean checkout

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: command line checks; regression: command line checks
- **Source:** US1-AS1, FR-003
- **Objective:** Lint, type check, unit tests, build, database and ownership tests are green.
- **Preconditions:** New clone, its own database.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run lint, type check, unit tests and build | N/A | All succeed |
| 2 | Run the database tests and the ownership tests | N/A | All succeed |

**Expected Result (overall):** Lint, type check, unit tests, build, database and ownership tests are green.

### TC-003: Data jobs and history backfill fill an empty database

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs command line jobs; regression: runs command line jobs
- **Source:** US1-AS2, FR-004, FR-005
- **Objective:** Every data job ends successfully on real data.
- **Preconditions:** Empty database; kept price archives copied in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the catalog import, price, exchange-rate and image jobs | N/A | Each exits 0 |
| 2 | Run the price history backfill | N/A | Exits 0, having worked through the latest day with an archive |

**Expected Result (overall):** Every data job ends successfully on real data.

### TC-004: Developer database is not touched

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks configuration and database rows; regression: checks a one-off run setting
- **Source:** FR-001
- **Objective:** The run uses only its own database, inbox and ports.
- **Preconditions:** Developer services running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the addresses in the clean checkout before any job | N/A | All point at the run's ports |
| 2 | Compare the developer database row counts before and after | N/A | Unchanged |

**Expected Result (overall):** The run uses only its own database, inbox and ports.

### TC-005: Full regression suite passes

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the existing suite, not a new test; regression: the case is the suite itself
- **Source:** US3-AS1, FR-009
- **Objective:** No regression in the existing browser tests.
- **Preconditions:** Clean checkout.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run e2e/web/regression | N/A | All tests pass |

**Expected Result (overall):** No regression in the existing browser tests.

### TC-006: Every launch feature works at 360px and 1440px

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a person to judge the walk-through; regression: one-off walk-through
- **Source:** US2-AS1, FR-007
- **Objective:** L1-L15 work on phone and desktop.
- **Preconditions:** Real data; a signed-in collector with a holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Use each feature L1-L15 | width 360px | Data loads, main action succeeds, no sideways overflow, no console error |
| 2 | Repeat | width 1440px | Same |
| 3 | Note what cannot be checked locally | Google sign-in, analytics vendor | Recorded as not tested |

**Expected Result (overall):** L1-L15 work on phone and desktop.

### TC-007: Search p95 is under 500 ms

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: command line measurement; regression: command line measurement
- **Source:** US2-AS2, FR-008
- **Objective:** Search is fast enough on the full catalog.
- **Preconditions:** Imported catalog.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the search timing | N/A | p95 under 500 ms |

**Expected Result (overall):** Search is fast enough on the full catalog.

### TC-008: A dump restores into an empty server

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: database command line; regression: one-off drill
- **Source:** US3-AS2, FR-010
- **Objective:** Data can be moved.
- **Preconditions:** Filled run database; new empty server.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Dump the run's database | N/A | Dump succeeds |
| 2 | Create the roles and restore on the new server | N/A | No errors |
| 3 | Compare row counts and check access rules | N/A | Counts match; a visitor cannot read collector rows |

**Expected Result (overall):** Data can be moved.

### TC-009: The record states results, commit and overall verdict

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a document review; regression: a document review
- **Source:** FR-002, FR-011, FR-012
- **Objective:** The owner can see what was proved.
- **Preconditions:** Run finished.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the record in planning/acceptance | N/A | Each check has a result, the commit and repeat steps; no secrets; 'passed' only if all required checks passed |

**Expected Result (overall):** The owner can see what was proved.

### TC-010: A failed check is recorded and ticketed

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: depends on a failure and Jira; regression: one-off process
- **Source:** Edge case: a check fails
- **Objective:** Failures are not hidden.
- **Preconditions:** A check has failed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the record | N/A | Failed result, ticket key, overall not passed |

**Expected Result (overall):** Failures are not hidden.

### TC-011: Interrupted or unavailable steps are retried without breaking pacing

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs an outage; regression: cannot be provoked on demand
- **Source:** Edge case: source down; history job stops
- **Objective:** The run can be resumed.
- **Preconditions:** A step was interrupted.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the step again | N/A | It continues from kept archives, at its normal pacing |

**Expected Result (overall):** The run can be resumed.

---

## Not covered or unclear

- Google sign-in: no local client (PRD v4 question 2); recorded as not tested.
