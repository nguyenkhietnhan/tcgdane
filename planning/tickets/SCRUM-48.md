# SCRUM-48: Add Playwright end-to-end project e2e/web with a CI job

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-48
- **Story ID:** No matching story (infrastructure ticket from `planning/repo-restructure-plan.md` section 4, not in the PRD backlog or CSV)
- **Analyzed:** 2026-12-12
- **Verdict:** Ready to start

## 1. What the ticket asks for

- Add a Playwright test project in `e2e/web`, its own npm workspace, Chromium only.
- One page object (sign-up page) and one spec that checks sign-up form validation. It needs no email.
- `npm run e2e` from the repo root runs it. Vitest and Playwright must not pick up each other's files.
- A separate CI job `e2e-web` installs browsers, starts the local database, and uploads the report on failure. It is not a required check yet.
- Housekeeping: `.gitignore` entries, `.env.example` variables, `e2e/web/CLAUDE.md`, and updates to the root `CLAUDE.md` and `README.md`.
- A deliberately broken assertion must make the job fail (temporary, then undone).

## 2. User story analysis

- **Type:** technical / setup task typed as a Story. It has no user-facing outcome of its own, so the INVEST check is skipped. Its value is a safety net for sign-up (SCRUM-18) and later flows (plan Q-01).
- **Who, what, why:** the owner wants browser tests so that sign-up and later flows are tested in a real browser.
- **Main flow:** scaffold workspace, config, folders. Write the page object and spec. Wire the root script. Add the CI job. Prove it fails on a broken assertion.
- **Edge cases:**
  - The web server must start by itself locally and in CI, and must not reuse a stale server by accident.
  - Test IDs must exist in `planning/testcases/`.
  - Tests must not need Supabase credentials, because validation returns before any Supabase call.
  - Windows and Linux paths.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | `e2e/web` is its own workspace with `@playwright/test` | Clear | Root `workspaces` already includes `e2e/*`. |
| 1b | `playwright.config.ts`: base URL from `E2E_BASE_URL`, web server started automatically, trace on first retry, screenshot on failure, Chromium only | Clear | Default URL is not stated. Proposal: `http://localhost:3000` (restructure plan step 2). |
| 1c | Folders `specs/`, `pages/`, `fixtures/`, `helpers/` | Ambiguous | Git does not track empty folders. Proposal: a `.gitkeep` in the folders left empty. |
| 2 | One sign-up page object and one working spec (validation, no email) | Clear | Which cases to cover is open. Proposal: TC-008 (7-character password) and TC-009 (malformed email). |
| 3 | Test titles start with the manual test case ID from `planning/testcases/` | Ambiguous | IDs are `TC-001` to `TC-018` in SCRUM-18_TestCases.md, and SCRUM-47 has its own `TC-` numbers. Proposal: prefix with the ticket too, for example `SCRUM-18 TC-008: ...`, so the ID is unique. |
| 4a | `npm run e2e` runs it from the root | Clear | |
| 4b | Vitest does not pick up Playwright files, and the reverse | Clear | Vitest includes only `apps/web/tests/**/*.test.{ts,tsx}`. Playwright `testDir` is `./specs` with `*.spec.ts`. |
| 5a | CI has a separate `e2e-web` job with browsers installed, local database started, report uploaded on failure | Clear | The local database is not needed by the validation spec. See question 2. |
| 5b | Not a required check until stable | Clear | Branch protection cannot be enforced on this plan, so this is a naming and process rule. |
| 6 | `.gitignore` covers `playwright-report/`, `test-results/`, `e2e/**/.auth/`; `.env.example` lists new variables | Clear | Which variables is not named. Proposal: `E2E_BASE_URL`, plus the local Supabase URL and keys the later email helper needs (restructure plan step 6). |
| 7 | `e2e/web/CLAUDE.md` states conventions; root `CLAUDE.md` and `README.md` list the new commands | Clear | |
| 8 | A deliberately broken assertion fails the job (temporary, then undone) | Clear | Per `CLAUDE.md`, break it on the ticket branch, watch CI, undo in a follow-up commit. |
| Missing | Artifacts on failure only? Trace and screenshot files included in the upload? | Missing (minor) | Proposal: upload `e2e/web/playwright-report/` and `e2e/web/test-results/` with `if: failure()`. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-47 (restructure to `apps/web`) | Jira link, plan section 5 | Done (PR #21 merged, `apps/web` and workspaces exist on `main`) | Was the only blocker. Resolved. |
| SCRUM-18 (sign-up page) | Implied: the spec tests its form | Done, `apps/web/src/app/sign-up/` exists | Provides the page under test. |
| Docker | CI and local `supabase db start` | Docker 29.10.1 installed locally; GitHub runners have it | Needed only if the database is started. |
| Hosted services, accounts, paid tools | None | N/A | None needed. |

This ticket blocks the later tickets listed under "Out of scope" (email-link sign-up test, sign-in setup, mobile tests) and Q-01 (E2E tests, S4).

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Backlog entry | SCRUM-48, 3 points, S1, label Should | No row in the sprint plan or CSV. Restructure plan section 5 lists it as an infrastructure ticket, 3 points, S1. | Not mentioned | None found. The restructure plan says tickets tracked only in Jira need no CSV change. `backlog-sync.test.ts` is unaffected. |
| Test case IDs | "manual test case ID from `planning/testcases/`" | Q-01 plans E2E for sign-up, search, add holding, value, delete account | N/A | IDs repeat between tickets (`TC-001` in both SCRUM-18 and SCRUM-47), so include the ticket key in the title. |

## 6. Technical approach and subtasks

Stay within the stack: plain npm workspaces, Node 24, no task runner (restructure plan decision 3).

1. **Workspace.** `e2e/web/package.json` (`@tcgdane/e2e-web`, private) with `@playwright/test`; root script `"e2e": "npm run e2e -w @tcgdane/e2e-web"`. Check: `npm ci` works, lockfile changes only by the new package.
2. **Config.** `playwright.config.ts`: `testDir: "./specs"`, `testMatch: "**/*.spec.ts"`, `baseURL` from `E2E_BASE_URL` (default `http://localhost:3000`), `webServer` (`npm run dev -w @tcgdane/web` locally; build and start in CI), `trace: "on-first-retry"`, `screenshot: "only-on-failure"`, `retries` 1 in CI, one Chromium project. Run the config from the repo root and from `e2e/web`, with `cwd` set explicitly for the web server.
3. **Page object and spec.** `pages/sign-up.page.ts` (labels: Email, Password; button "Create account"; error messages from `apps/web/src/lib/auth.ts`). `specs/sign-up-validation.spec.ts` with titles such as `SCRUM-18 TC-008: ...` and `SCRUM-18 TC-009: ...`. Check that the server action returns the validation errors without any Supabase variable set. The form uses `noValidate`, so the errors come from the server action.
4. **Isolation.** Vitest `include` already restricts to `apps/web/tests`. Check by running both runners. Add ESLint ignore for `e2e/web/playwright-report` and `test-results` if lint covers them (lint runs only in `apps/web`, so probably unaffected).
5. **Files.** `.gitignore`, `apps/web/.env.example` (new variables), `e2e/web/CLAUDE.md`, root `CLAUDE.md` and `README.md` (`npm run e2e`, `npx playwright install chromium`, CI job).
6. **CI.** Job `e2e-web` in `.github/workflows/ci.yml`: checkout, Node 24, `npm ci`, `npx playwright install --with-deps chromium`, `npx supabase db start` (as the ticket requires), `npm run e2e`, upload report on failure. Keep job names `checks` and `database` unchanged.
7. **Prove failure.** Break an assertion on the ticket branch, push, confirm `e2e-web` fails and uploads the report, then undo in a follow-up commit.

Size: 3 points looks right (about 9 focused hours, with most of the risk in CI wiring).

## 7. Risks and open questions

1. Should the validation spec depend on the Supabase variables? Proposal: no. Validation fails before any Supabase call, so the spec must pass with no variables set. The server action imports the Supabase client module, so confirm that nothing throws at import time.
2. `supabase db start` is required by the ticket, but the sample spec does not use it. Proposal: do what the ticket says, as groundwork for the email-link test, and note in `e2e/web/CLAUDE.md` that the sample spec does not need it. Cost is CI minutes only.
3. Running `next build` in CI for the web server needs `NEXT_PUBLIC_*` values to be absent or dummy. Proposal: check that the build succeeds without them (CI's `checks` job does not build, so this is untested); otherwise use `next dev` in CI.
4. Port 3000 may already be in use locally. Proposal: `reuseExistingServer: !process.env.CI`.
5. Browser install is large and slow (about 1 minute). Proposal: cache is not needed for now.

## 8. Verdict

Ready to start. SCRUM-47, the only blocker, is Done. The open questions have safe defaults and none changes what gets built in a way that needs the owner.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-12
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Default base URL → `E2E_BASE_URL` defaults to `http://localhost:3000` (restructure plan step 2).
- Empty folders (`fixtures/`, `helpers/`) → keep them in git with a `.gitkeep`.
- Which cases the spec covers → TC-008 (7-character password) and TC-009 (malformed email) from `planning/testcases/SCRUM-18_TestCases.md`.
- Test title format → prefix with the ticket key, for example `SCRUM-18 TC-008: ...`, because TC numbers repeat between tickets.
- `.env.example` variables → `E2E_BASE_URL` plus the local Supabase URL and key names the later email helper needs. Names only, no values.
- Validation spec must pass with no Supabase variables set. The server action calls `validateSignUp` before `createClient()`, and the form uses `noValidate`. Confirm there is no import-time throw.
- `supabase db start` in the `e2e-web` job → keep it, as the ticket requires. Note in `e2e/web/CLAUDE.md` that the sample spec does not need it.
- CI web server → build and start if the build works without `NEXT_PUBLIC_*` values, otherwise `next dev`. Locally use `reuseExistingServer: !process.env.CI`.
- Report upload → `e2e/web/playwright-report/` and `e2e/web/test-results/` with `if: failure()`.
- No browser cache in CI for now.

### Notes
- Jira matches the report: SCRUM-48 is in Backlog, 3 points, sprint S1, and the only link (SCRUM-47) is Done. Nothing in the repository conflicts (`e2e/` does not exist yet, root workspaces already include `e2e/*`, Vitest includes only `tests/**/*.test.{ts,tsx}`).
- The ticket has no row in the sprint plan or CSV, which the restructure plan allows.
- S1 ends 2026-12-18.

### Owner answers
(Left for the owner. Keep whatever is written here.)
