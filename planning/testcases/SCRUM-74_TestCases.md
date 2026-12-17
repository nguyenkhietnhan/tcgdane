# SCRUM-74: Stable Sets pagination browser test - Test Cases

- **Source:** specs/SCRUM-74-sets-pagination-flaky-test/spec.md
- **Generated:** 2026-12-17
- **Total:** 7 test cases (P1: 3, P2: 2, P3: 2)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | TC-004 starts only after every other test has finished | P1 | AC-1 | none |
| TC-002 | No set is on both page 1 and page 2, read once each | P1 | AC-2 | none |
| TC-003 | TC-004 still runs when another test fails | P1 | AC-3 | none |
| TC-004 | The repeat step runs TC-004 without two copies at once | P2 | AC-4 | none |
| TC-005 | The regression run reports TC-004 in its one report | P2 | AC-5 | none |
| TC-006 | A run limited to some files still runs TC-004 last | P3 | Edge case 1 | none |
| TC-007 | TC-004 is skipped without the test data settings | P3 | Edge case 2 | none |

All commands are run from the repository root with a local Supabase and `E2E_SUPABASE_URL`, `E2E_SUPABASE_SERVICE_ROLE_KEY` and the app's Supabase variables set, unless a case says otherwise. "SCRUM-23 TC-004" below is the Sets pagination test.

## Test cases

### TC-001: TC-004 starts only after every other test has finished

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks the test runner from a command line, not a browser; regression: a one-off check of this change.
- **Source:** AC-1
- **Objective:** TC-004 runs alone at the end of a full run.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the whole browser suite | `npm run e2e` | The run finishes |
| 2 | Read the run output | N/A | SCRUM-23 TC-004 is listed last, after every other test, and runs once |

**Expected Result (overall):** No other test runs while TC-004 runs.

### TC-002: No set is on both page 1 and page 2, read once each

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: already automated as SCRUM-23 TC-004, so a second spec would duplicate it; regression: SCRUM-23 TC-004 is already in the regression suite.
- **Source:** AC-2
- **Objective:** The pagination check is strict and stable.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the whole browser suite 5 times | `npm run e2e` | N/A |
| 2 | Read the result of SCRUM-23 TC-004 in each run | N/A | It passes 5 of 5 times with no retry |
| 3 | Read the test's code | N/A | Page 1 and page 2 are read once each, with no read-again retry |

**Expected Result (overall):** Page 1 and page 2 never share a set.

### TC-003: TC-004 still runs when another test fails

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a deliberately broken test and a command line; regression: a one-off check.
- **Source:** AC-3
- **Objective:** A failure elsewhere does not hide TC-004's result.
- **Preconditions:** A temporary local test that always fails (never committed)

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the suite | `npm run e2e` | The temporary test fails |
| 2 | Read the result of SCRUM-23 TC-004 | N/A | It was run and reported |

**Expected Result (overall):** TC-004 is run after a failing test.

### TC-004: The repeat step runs TC-004 without two copies at once

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command line check; regression: covered by the CI step itself.
- **Source:** AC-4
- **Objective:** Repeats do not make TC-004 interfere with itself.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the CI repeat command | `npm run e2e -w @tcgdane/e2e-web -- regression/sets tickets/SCRUM-23 --repeat-each=3 --retries=0` | The run passes |
| 2 | Read the run output | N/A | SCRUM-23 TC-004 is run at least once, after the other tests, never two copies together |

**Expected Result (overall):** The repeat step runs TC-004 safely.

### TC-005: The regression run reports TC-004 in its one report

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks the run's report file; regression: a one-off check.
- **Source:** AC-5
- **Objective:** The regression result still includes TC-004.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the regression command with a JSON report | `npm run e2e -w @tcgdane/e2e-web -- --project=regression --retries=2 --reporter=list,json` | The run finishes |
| 2 | Look for SCRUM-23 TC-004 in the report | N/A | It is there once, with its result, together with the other regression tests |

**Expected Result (overall):** One report holds TC-004 and the other regression tests.

### TC-006: A run limited to some files still runs TC-004 last

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a command line check; regression: a one-off check.
- **Source:** Edge case 1
- **Objective:** Filtered runs keep the ordering.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run one ticket's tests | `npm run e2e -w @tcgdane/e2e-web -- tickets/SCRUM-23` | The run passes |
| 2 | Read the run output | N/A | SCRUM-23 TC-004 runs on its own after the selected tests |

**Expected Result (overall):** TC-004 is included and runs last.

### TC-007: TC-004 is skipped without the test data settings

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: depends on the environment of the run; regression: a one-off check.
- **Source:** Edge case 2
- **Objective:** A run without the settings does not fail on TC-004.
- **Preconditions:** `E2E_SUPABASE_URL` and `E2E_SUPABASE_SERVICE_ROLE_KEY` not set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the Sets tests | `npm run e2e -w @tcgdane/e2e-web -- regression/sets` | The run finishes |
| 2 | Read the result of SCRUM-23 TC-004 | N/A | Skipped |

**Expected Result (overall):** TC-004 is skipped, as before.

---

## Not covered or unclear

- "A test added later that adds sets needs no change" (Edge case 3): cannot be run today; it follows from TC-001.
- "An app defect makes TC-004 fail" (Edge case 4): needs a deliberately broken app; step 3 of TC-002 checks that nothing reads again until it passes.
