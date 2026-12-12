# Feature Specification: Playwright end-to-end project e2e/web with a CI job

**Feature Branch**: `tickets/SCRUM-48`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "SCRUM-48: Add Playwright end-to-end project e2e/web with a CI job. As the owner, I want a Playwright project in e2e/web, so that sign-up and later flows are tested end to end in a real browser."

## Clarifications

### Session 2026-12-12

- Q: Which web server does the CI job use for the tests? → A: A production build and start if the build works without Supabase values; otherwise the development server (planning/tickets/SCRUM-48.md section 9).
- Q: Which cases does the sample spec cover, and how is a title written? → A: TC-008 (7-character password) and TC-009 (malformed email) from SCRUM-18_TestCases.md, titled `SCRUM-18 TC-008: ...` so the ID is unique across tickets (section 9).
- Q: How many retries does CI allow? → A: One retry in CI, none locally, so the trace-on-first-retry setting has an effect (plan section 4 default).
- Q: Does the spec assert the exact error text? → A: Yes, the messages shown by the form ("Use at least 8 characters.", "Enter a valid email address."), read from the same source the app uses where practical.
- Q: Are Supabase values needed in CI for the sample spec? → A: No. The job starts the local database as the ticket requires, but the spec must pass without it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Run browser tests of sign-up from the repo root (Priority: P1)

As the owner, I run one command from the repository root and a real browser opens the sign-up page, fills in the form wrongly on purpose, and checks that the right error messages appear. The app starts by itself, and I need no email inbox and no Supabase keys.

**Why this priority**: This is the whole point of the ticket: a working end-to-end test project that later flows can be added to.

**Independent Test**: On a clean checkout, run `npm ci` and `npm run e2e` from the root. The sign-up validation spec passes.

**Acceptance Scenarios**:

1. **Given** a clean checkout with dependencies installed and the Chromium browser installed, **When** the owner runs `npm run e2e` from the root, **Then** the app is started automatically, the sign-up validation spec runs in Chromium and passes, and the app is stopped afterwards.
2. **Given** an app already running at the address in `E2E_BASE_URL`, **When** the owner runs the tests locally, **Then** they run against that address and do not start a second app.
3. **Given** no Supabase variables are set, **When** the validation spec runs, **Then** it still passes, because validation fails before any call to Supabase.
4. **Given** a test fails, **When** the run ends, **Then** a screenshot of the failure is kept, and a trace is kept for a retried test.
5. **Given** the spec file, **When** the owner reads its test titles, **Then** each starts with the ticket and manual test case ID it automates (`SCRUM-18 TC-008: ...` for a 7-character password, `SCRUM-18 TC-009: ...` for a malformed email), and those IDs exist in `planning/testcases/SCRUM-18_TestCases.md`.

---

### User Story 2 - A separate CI job runs the browser tests (Priority: P2)

As the owner, I want every pull request and push to `main` to run the browser tests in their own CI job, so that a broken sign-up page is caught without slowing or blocking the existing checks.

**Why this priority**: Tests that only run on one laptop protect little. It depends on User Story 1.

**Independent Test**: Open a pull request. The checks list shows `e2e-web` next to `checks` and `database`, and it passes.

**Acceptance Scenarios**:

1. **Given** a pull request, **When** CI runs, **Then** a job named `e2e-web` runs separately from `checks` and `database`, installs the browser, starts the local database and runs `npm run e2e`.
2. **Given** a failing test, **When** the `e2e-web` job ends, **Then** the job fails and the report and test results are uploaded as a downloadable artifact.
3. **Given** a passing run, **When** the job ends, **Then** nothing is uploaded.
4. **Given** the job is new, **When** the owner looks at the repository rules, **Then** `e2e-web` is not listed as a required check.
5. **Given** the temporary deliberately broken assertion is pushed on the ticket branch, **When** CI runs, **Then** `e2e-web` fails; after the follow-up commit that undoes it, the job passes.

---

### User Story 3 - Conventions are written down and the two test runners stay apart (Priority: P3)

As the owner (and as a later session of Claude), I want the layout, naming rules and commands written in the repository, so that new specs follow the same pattern and the unit tests and browser tests never run each other's files.

**Why this priority**: It keeps later tickets (email-link sign-up, sign-in setup) consistent, but nothing runs without it.

**Independent Test**: Run `npm test` and `npm run e2e`; each runs only its own files. Read `e2e/web/CLAUDE.md`, the root `CLAUDE.md` and `README.md` and find the commands.

**Acceptance Scenarios**:

1. **Given** the e2e project exists, **When** `npm test` runs, **Then** no Playwright file is picked up.
2. **Given** the unit tests exist, **When** `npm run e2e` runs, **Then** no Vitest file is picked up.
3. **Given** the pages, fixtures and helpers folders, **When** the owner browses `e2e/web`, **Then** `specs/`, `pages/`, `fixtures/` and `helpers/` all exist, including the ones that hold no code yet.
4. **Given** the new variables, **When** the owner opens `apps/web/.env.example`, **Then** it lists the variable names for the base URL and the local Supabase values the later email helper needs, with no values.
5. **Given** Playwright output folders, **When** tests run, **Then** `playwright-report/`, `test-results/` and `e2e/**/.auth/` do not show up in `git status`.

### Edge Cases

- The default port is already used by another program: locally the tests reuse a server that is already running at the base address; in CI a new server is always started.
- The browser is not installed yet: the run fails with Playwright's own message, and the docs name the install command.
- The `e2e-web` job starts a local database that the sample spec does not use; the conventions file says so, so nobody thinks the spec depends on it.
- A test title without a test case ID is not allowed by the conventions.
- Test case numbers repeat between tickets (for example `TC-001` in two files), so titles include the ticket key.
- A flaky run: one retry in CI (none locally), with the trace kept for the retried test.
- Out of scope, and therefore not tested: sign-up through the email link, sign-in session setup, mobile tests.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository MUST have `e2e/web` as its own workspace that depends on Playwright's test package, and it MUST be part of the root workspaces.
- **FR-002**: The Playwright configuration MUST take the base address from `E2E_BASE_URL` (default `http://localhost:3000`), start the web app automatically, keep a trace on the first retry, keep a screenshot on failure, and use Chromium only.
- **FR-003**: Locally the run MUST reuse an app that is already running at the base address; in CI it MUST start its own, using a production build if it builds without Supabase values, otherwise the development server.
- **FR-004**: `e2e/web` MUST contain the folders `specs/`, `pages/`, `fixtures/` and `helpers/`; folders without code MUST be kept in git with a placeholder file.
- **FR-005**: There MUST be one page object for the sign-up page and one spec for sign-up validation that needs no email and no Supabase variables.
- **FR-006**: The spec MUST cover a 7-character password (`SCRUM-18 TC-008`) and a malformed email (`SCRUM-18 TC-009`), and check the error messages the sign-up form shows. Each test title MUST start with the ticket key and manual test case ID.
- **FR-007**: `npm run e2e` MUST run the project from the repository root.
- **FR-008**: Vitest MUST NOT pick up Playwright files, and Playwright MUST NOT pick up Vitest files.
- **FR-009**: CI MUST have a separate job `e2e-web` that installs Chromium with its system dependencies, starts the local database, runs the tests, and on failure uploads `e2e/web/playwright-report/` and `e2e/web/test-results/`. The existing jobs `checks` and `database` MUST keep their names and behaviour.
- **FR-010**: `e2e-web` MUST NOT be made a required check until it is stable; the docs MUST say so.
- **FR-011**: `.gitignore` MUST cover `playwright-report/`, `test-results/` and `e2e/**/.auth/`.
- **FR-012**: `apps/web/.env.example` MUST list `E2E_BASE_URL` and the local Supabase variable names needed by the later email helper, names only.
- **FR-013**: `e2e/web/CLAUDE.md` MUST state the conventions: layout, test title format, how to run, rules for test data, and that the sample spec does not need the database.
- **FR-014**: The root `CLAUDE.md` and `README.md` MUST list the new commands (run the tests, install the browser) and the CI job.
- **FR-015**: A deliberately broken assertion MUST be shown to fail the `e2e-web` job on the ticket branch, then be undone in a follow-up commit.

### Key Entities *(include if feature involves data)*

- **Spec**: one test file in `specs/`, whose test titles begin with a ticket key and a manual test case ID.
- **Page object**: a class in `pages/` that wraps one page of the app (here, sign-up) so specs do not repeat selectors.
- **Test report**: the report and result files produced by a run, ignored by git and uploaded by CI only on failure.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From a clean checkout, the owner runs the browser tests with one command from the root, and the sample spec passes.
- **SC-002**: The sample spec passes with no Supabase variables and no email access.
- **SC-003**: Each pull request shows a separate `e2e-web` result, and the existing `checks` and `database` results are unchanged.
- **SC-004**: The deliberately broken assertion makes `e2e-web` fail, and the report is downloadable; after the undo commit the job passes.
- **SC-005**: Running the unit tests and the browser tests picks up zero files of the other kind.
- **SC-006**: Every command and convention for the browser tests is found in `e2e/web/CLAUDE.md`, the root `CLAUDE.md` or `README.md`, so a new spec can be added without asking.

## Assumptions

- The only user is the owner (and Claude sessions working for them); there is no end-user behaviour change.
- The sign-up page and its validation messages from SCRUM-18 already exist and are not changed here.
- Repository restructure (SCRUM-47) is done: the app is in `apps/web` and the root workspaces already include `e2e/*`.
- Chromium is the only browser; mobile viewports and other browsers are out of scope.
- The ticket has no row in the sprint plan or CSV; no CSV change is needed (restructure plan section 5).
- CI runners provide Docker for the local database; no hosted service, account or paid tool is needed.
- No browser cache in CI for now.
- Out of scope: email-link sign-up test through the local mailbox, sign-in session setup, mobile test project.
