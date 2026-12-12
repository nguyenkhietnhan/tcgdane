# SCRUM-48: Add Playwright end-to-end project e2e/web with a CI job - Test Cases

- **Source:** specs/SCRUM-48-playwright-e2e-web-ci/spec.md (section "User Scenarios & Testing")
- **Generated:** 2026-12-12
- **Total:** 20 test cases (P1: 7, P2: 8, P3: 5)

## Summary

| ID | Title | Priority | Source |
|---|---|---|---|
| TC-001 | `npm run e2e` starts the app and the sign-up spec passes | P1 | US1-AC1 |
| TC-002 | Sign-up validation spec passes with no Supabase variables | P1 | US1-AC3 |
| TC-003 | CI runs a separate `e2e-web` job | P1 | US2-AC1 |
| TC-004 | A failing test fails the job and uploads the report | P1 | US2-AC2 |
| TC-005 | Deliberately broken assertion fails `e2e-web`, then passes after undo | P1 | US2-AC5 |
| TC-006 | `npm test` does not pick up Playwright files | P1 | US3-AC1 |
| TC-007 | `npm run e2e` does not pick up Vitest files | P1 | US3-AC2 |
| TC-008 | Locally, an app already running at `E2E_BASE_URL` is reused | P2 | US1-AC2 |
| TC-009 | Failure keeps a screenshot; a retried test keeps a trace | P2 | US1-AC4 |
| TC-010 | Test titles start with ticket key and manual test case ID | P2 | US1-AC5 |
| TC-011 | A passing run uploads nothing | P2 | US2-AC3 |
| TC-012 | `e2e-web` is not a required check | P2 | US2-AC4 |
| TC-013 | The four folders exist, including empty ones | P2 | US3-AC3 |
| TC-014 | `.env.example` lists the new variable names without values | P2 | US3-AC4 |
| TC-015 | Playwright output folders are ignored by git | P2 | US3-AC5 |
| TC-016 | In CI a new server is always started | P3 | Edge case: port already used |
| TC-017 | Browser not installed gives a clear failure and the docs name the install command | P3 | Edge case: browser not installed |
| TC-018 | Conventions file says the sample spec does not need the database | P3 | Edge case: unused local database |
| TC-019 | A test title without a test case ID is not allowed by the conventions | P3 | Edge case: title without ID |
| TC-020 | One retry in CI, none locally, trace kept on the retry | P3 | Edge case: flaky run |

## Test cases

### TC-001: `npm run e2e` starts the app and the sign-up spec passes

- **Priority:** P1 (main flow of User Story 1)
- **Source:** US1-AC1 (clean checkout, run from root: app started automatically, spec passes in Chromium, app stopped afterwards)
- **Objective:** Verify one command from the root runs the sign-up validation spec end to end.
- **Preconditions:** Clean checkout, `npm ci` done, Chromium installed, nothing listening on port 3000.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the e2e command from the repository root | `npm run e2e` | The web app starts without manual action |
| 2 | Wait for the run to finish | N/A | The sign-up validation spec runs in Chromium and passes |
| 3 | Check for the app process | N/A | The app is no longer running |

**Expected Result (overall):** One command starts the app, passes the spec in Chromium and stops the app.

---

### TC-002: Sign-up validation spec passes with no Supabase variables

- **Priority:** P1 (the spec must not depend on hosted services)
- **Source:** US1-AC3 (no Supabase variables set: spec still passes)
- **Objective:** Verify the spec needs no Supabase values or email access.
- **Preconditions:** No Supabase variables in the environment or in `.env.local`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the e2e command from the root | `npm run e2e` | N/A |
| 2 | Read the result | N/A | The spec passes |

**Expected Result (overall):** The validation spec passes without Supabase variables.

---

### TC-003: CI runs a separate `e2e-web` job

- **Priority:** P1 (the CI job is the second main deliverable)
- **Source:** US2-AC1 (job `e2e-web` separate from `checks` and `database`: installs the browser, starts the local database, runs `npm run e2e`)
- **Objective:** Verify the job exists and does the stated steps.
- **Preconditions:** A pull request from the ticket branch.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the pull request checks list | N/A | `e2e-web` is listed next to `checks` and `database` |
| 2 | Open the `e2e-web` log | N/A | The log shows the browser install, the local database start and `npm run e2e` |

**Expected Result (overall):** `e2e-web` runs as its own job with the browser install, database start and test run.

---

### TC-004: A failing test fails the job and uploads the report

- **Priority:** P1 (failure must be visible and diagnosable)
- **Source:** US2-AC2 (failing test: job fails, report and test results uploaded as a downloadable artifact)
- **Objective:** Verify failure output is kept.
- **Preconditions:** A pushed commit with a failing test (see TC-005).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the failed `e2e-web` run | N/A | The job is marked failed |
| 2 | Open the run's artifacts | N/A | An artifact with the report and test results is listed |
| 3 | Download it | N/A | It contains `playwright-report/` and `test-results/` content |

**Expected Result (overall):** The job fails and the report and results can be downloaded.

---

### TC-005: Deliberately broken assertion fails `e2e-web`, then passes after undo

- **Priority:** P1 (proves the job can fail)
- **Source:** US2-AC5 (broken assertion on the ticket branch: job fails; after the undo commit it passes)
- **Objective:** Verify the job is not always green.
- **Preconditions:** Ticket branch with the passing spec pushed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Change one assertion so it is wrong, commit and push | A wrong expected message | N/A |
| 2 | Wait for CI | N/A | `e2e-web` fails |
| 3 | Undo the change in a follow-up commit and push | N/A | N/A |
| 4 | Wait for CI | N/A | `e2e-web` passes |

**Expected Result (overall):** The job fails on the broken assertion and passes once it is undone.

---

### TC-006: `npm test` does not pick up Playwright files

- **Priority:** P1
- **Source:** US3-AC1
- **Objective:** Verify Vitest ignores the e2e project.
- **Preconditions:** `e2e/web` contains the sample spec.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the unit tests from the root | `npm test` | N/A |
| 2 | Read the list of test files run | N/A | No file from `e2e/web` is listed |

**Expected Result (overall):** Vitest runs only its own files.

---

### TC-007: `npm run e2e` does not pick up Vitest files

- **Priority:** P1
- **Source:** US3-AC2
- **Objective:** Verify Playwright ignores the unit tests.
- **Preconditions:** `apps/web/tests` contains Vitest files.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the e2e command from the root | `npm run e2e` | N/A |
| 2 | Read the list of tests run | N/A | No file from `apps/web/tests` is listed |

**Expected Result (overall):** Playwright runs only its own specs.

---

### TC-008: Locally, an app already running at `E2E_BASE_URL` is reused

- **Priority:** P2
- **Source:** US1-AC2
- **Objective:** Verify no second app is started.
- **Preconditions:** The app runs at the address in `E2E_BASE_URL`; not in CI.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the e2e command from the root | `npm run e2e` | N/A |
| 2 | Watch the output and processes | N/A | No second app is started, and the tests run against the running one |

**Expected Result (overall):** The tests use the running app.

---

### TC-009: Failure keeps a screenshot; a retried test keeps a trace

- **Priority:** P2
- **Source:** US1-AC4
- **Objective:** Verify the failure evidence settings.
- **Preconditions:** A test that fails (temporary wrong assertion), run with a retry (CI setting).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the failing test | N/A | The test fails |
| 2 | Open `test-results/` | N/A | A screenshot of the failure exists |
| 3 | Look for the retried test's folder | N/A | A trace file exists for it |

**Expected Result (overall):** Screenshot and trace are kept as stated.

---

### TC-010: Test titles start with ticket key and manual test case ID

- **Priority:** P2
- **Source:** US1-AC5
- **Objective:** Verify the titles and that the IDs exist.
- **Preconditions:** The spec file exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the test titles in the spec | N/A | Titles start with `SCRUM-18 TC-008:` and `SCRUM-18 TC-009:` |
| 2 | Search `planning/testcases/SCRUM-18_TestCases.md` for each ID | `TC-008`, `TC-009` | Both exist, for the 7-character password and the malformed email |

**Expected Result (overall):** Every title carries an ID that exists in the manual test cases.

---

### TC-011: A passing run uploads nothing

- **Priority:** P2
- **Source:** US2-AC3
- **Objective:** Verify no artifact on success.
- **Preconditions:** A passing `e2e-web` run.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the run's artifacts | N/A | No report artifact is listed |

**Expected Result (overall):** Nothing is uploaded when the job passes.

---

### TC-012: `e2e-web` is not a required check

- **Priority:** P2
- **Source:** US2-AC4
- **Objective:** Verify the job is not required.
- **Preconditions:** Access to the repository rules.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Look at the repository's required checks | N/A | `e2e-web` is not listed |
| 2 | Read the docs | N/A | They say it becomes required only when stable |

**Expected Result (overall):** The job is optional and the docs say why.

---

### TC-013: The four folders exist, including empty ones

- **Priority:** P2
- **Source:** US3-AC3
- **Objective:** Verify the layout survives a fresh clone.
- **Preconditions:** A fresh clone of the branch.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | List `e2e/web` | N/A | `specs/`, `pages/`, `fixtures/` and `helpers/` exist |

**Expected Result (overall):** All four folders exist, including those without code.

---

### TC-014: `.env.example` lists the new variable names without values

- **Priority:** P2
- **Source:** US3-AC4
- **Objective:** Verify the names are documented and no value is committed.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `apps/web/.env.example` | N/A | It lists `E2E_BASE_URL` and the local Supabase variable names for the later email helper |
| 2 | Check each new line | N/A | None has a value |

**Expected Result (overall):** Names are listed, with no values.

---

### TC-015: Playwright output folders are ignored by git

- **Priority:** P2
- **Source:** US3-AC5
- **Objective:** Verify generated files are not tracked.
- **Preconditions:** Tests have run once.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `git status` | N/A | `playwright-report/`, `test-results/` and `e2e/**/.auth/` do not appear |

**Expected Result (overall):** Output folders are ignored.

---

### TC-016: In CI a new server is always started

- **Priority:** P3
- **Source:** Edge case: default port already used (in CI a new server is always started)
- **Objective:** Verify CI does not reuse a server.
- **Preconditions:** A CI run.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the `e2e-web` log | N/A | The log shows the app being started by the test run |

**Expected Result (overall):** CI starts its own server.

---

### TC-017: Browser not installed gives a clear failure and the docs name the install command

- **Priority:** P3
- **Source:** Edge case: browser not installed
- **Objective:** Verify the failure is understandable.
- **Preconditions:** Chromium for Playwright is not installed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the e2e command | `npm run e2e` | The run fails with Playwright's own message about the missing browser |
| 2 | Search the docs for the install command | N/A | `e2e/web/CLAUDE.md` or `README.md` names it |

**Expected Result (overall):** The failure is clear and the fix is documented.

---

### TC-018: Conventions file says the sample spec does not need the database

- **Priority:** P3
- **Source:** Edge case: `e2e-web` starts a local database the sample spec does not use
- **Objective:** Verify the note exists.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read `e2e/web/CLAUDE.md` | N/A | It states the sample spec does not use the local database |

**Expected Result (overall):** The note is written.

---

### TC-019: A test title without a test case ID is not allowed by the conventions

- **Priority:** P3
- **Source:** Edge case: test title without an ID
- **Objective:** Verify the rule is written.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read `e2e/web/CLAUDE.md` | N/A | It says titles must start with the ticket key and test case ID |

**Expected Result (overall):** The rule is written in the conventions.

---

### TC-020: One retry in CI, none locally, trace kept on the retry

- **Priority:** P3
- **Source:** Edge case: flaky run
- **Objective:** Verify the retry settings.
- **Preconditions:** A failing test (temporary).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the failing test locally | N/A | It runs once |
| 2 | Run it in CI | N/A | It runs twice, and a trace is kept for the retry |

**Expected Result (overall):** CI retries once with a trace; local runs do not retry.

---

## Not covered or unclear

- Out of scope in the spec, so not tested: sign-up through the email link, sign-in session setup, mobile tests.
- Edge case "test case numbers repeat between tickets, so titles include the ticket key" is checked inside TC-010.
- Success criteria SC-001 to SC-006 repeat the scenarios above and have no separate cases.
