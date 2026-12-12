---

description: "Task list for SCRUM-48"
---

# Tasks: Playwright end-to-end project e2e/web with a CI job

**Input**: Design documents from `/specs/SCRUM-48-playwright-e2e-web-ci/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md (no stored data), quickstart.md

**Tests**: The deliverable is the test project itself; the sample spec is task T006. Checks use the commands in quickstart.md.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [x] T001 Create the workspace `e2e/web/package.json` (name `@tcgdane/e2e-web`, private, script `e2e` = `playwright test`) with `@playwright/test` ^1.66 as a devDependency, and `e2e/web/tsconfig.json`; run `npm install` at the root to update `package-lock.json`
- [x] T002 Add the root script `"e2e": "npm run e2e -w @tcgdane/e2e-web"` to `package.json`
- [x] T003 [P] Add `playwright-report/`, `test-results/` and `e2e/**/.auth/` to `.gitignore`
- [x] T004 [P] Create the folders `e2e/web/fixtures/` and `e2e/web/helpers/` with a `.gitkeep` each

## Phase 2: Foundational

- [x] T005 Write `e2e/web/playwright.config.ts` per research.md items 2-4: `testDir ./specs`, `testMatch **/*.spec.ts`, `baseURL` from `E2E_BASE_URL` (default `http://localhost:3000`), Chromium project only, `trace on-first-retry`, `screenshot only-on-failure`, `retries` 1 in CI and 0 locally, html and list reporters, and `webServer` (cwd repo root, `url` = base URL, `reuseExistingServer: !process.env.CI`; local `npm run dev -w @tcgdane/web`, CI build and start, falling back to the dev server if the build needs `NEXT_PUBLIC_*` values)

## Phase 3: User Story 1 - Run browser tests of sign-up from the repo root (P1)

**Goal**: One command from the root runs the sign-up validation spec.

**Independent Test**: quickstart.md steps 1-3 and 6.

- [x] T006 [P] [US1] Create the page object `e2e/web/pages/sign-up.page.ts` (open `/sign-up`, fill email and password by label, submit "Create account", expose the email and password error locators)
- [x] T007 [US1] Create `e2e/web/specs/sign-up-validation.spec.ts` with tests titled `SCRUM-18 TC-008: ...` (7-character password shows "Use at least 8 characters.") and `SCRUM-18 TC-009: ...` (malformed email shows "Enter a valid email address."), using the page object
- [x] T008 [US1] Install Chromium and run `npm run e2e` from the root with no Supabase variables; both tests pass and the app stops. Also run with `npm run dev` already running (reuse). Confirm whether `npm run build -w @tcgdane/web` works without `NEXT_PUBLIC_*` values and record the answer in research.md item 3
- [x] T009 [US1] Check evidence: temporarily break an assertion, confirm a screenshot appears in `e2e/web/test-results/`, undo it

## Phase 4: User Story 2 - A separate CI job runs the browser tests (P2)

**Goal**: `e2e-web` runs on every pull request and push to `main`.

**Independent Test**: quickstart.md step 7.

- [x] T010 [US2] Add the job `e2e-web` to `.github/workflows/ci.yml` per research.md item 7 (checkout, Node 24 with npm cache, `npm ci`, `npx playwright install --with-deps chromium`, `npx supabase db start`, `npm run e2e`, `actions/upload-artifact@v4` with `if: failure()` for `e2e/web/playwright-report/` and `e2e/web/test-results/`); leave `checks` and `database` unchanged
- [x] T011 [US2] Commit and push so CI runs; confirm `e2e-web` passes (done in the pull request step, when CI is available)
- [x] T012 [US2] Prove failure: push a deliberately broken assertion on the ticket branch, confirm `e2e-web` fails and uploads the report, then undo it in a follow-up commit and confirm the job passes (manual, needs CI)

## Phase 5: User Story 3 - Conventions and separate runners (P3)

**Goal**: Conventions are written down and the two runners stay apart.

**Independent Test**: quickstart.md steps 4, 5 and 8.

- [x] T013 [P] [US3] Add the variable names `E2E_BASE_URL`, `E2E_SUPABASE_URL`, `E2E_SUPABASE_SERVICE_ROLE_KEY`, `E2E_MAILBOX_URL` (no values) with a short comment to `apps/web/.env.example`
- [x] T014 [P] [US3] Write `e2e/web/CLAUDE.md`: layout, how to run and install the browser, test title format (`<TICKET> TC-nnn: ...`, ID must exist in `planning/testcases/`), page object rules, test data rules, that the sample spec does not need the database, and that `e2e-web` is not a required check until stable
- [x] T015 [P] [US3] Update the root `CLAUDE.md` (repository state, commands, layout "Later" line, CI description) and `README.md` (command table, delivery section) with `npm run e2e`, `npx playwright install chromium` and the `e2e-web` job
- [x] T016 [US3] Verify separation: `npm test` lists no `e2e/` file and `npm run e2e` lists no `apps/web/tests` file; `git status` shows no report folders after a run

## Phase 6: Polish

- [x] T017 Run `npm run lint`, `npm run typecheck`, `npm test` from the root and `npx tsc --noEmit -p e2e/web`; fix anything found
- [x] T018 Walk through quickstart.md and fix any step that does not match reality

## Dependencies

- T001 before everything. T002-T004 after T001. T005 after T001.
- US1 (T006-T009) needs T005. US2 (T010-T012) needs US1. US3 docs (T013-T015) can start after T005; T016 needs US1.
- Parallel: T003 and T004; T006 with T013-T015.

## Implementation strategy

MVP is Phase 1 to Phase 3 (a working local run). Then the CI job, then the documents. T011 and T012 depend on CI and happen in the pull request step.
