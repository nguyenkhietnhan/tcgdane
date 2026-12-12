# Repository restructure plan: `apps/` and `e2e/`

Status: proposal, not started. Date: 2026-12-12.

Written to be split into Jira tickets. Section 5 gives the ticket breakdown; sections 3 and 4 hold the steps.

## 1. Goal

Move from "one Next.js app at the repo root" to a layout with one folder per app and one per test suite, so a mobile app and its tests can be added later without another reshuffle.

Why now: the app is small, no mobile code exists, and a late move costs more.

## 2. Target structure

```
tcgdane/
├── .github/workflows/        CI (root only: GitHub ignores nested ones)
├── .claude/                  skills, hooks, settings (shared)
├── .specify/                 Spec Kit (shared)
├── .mcp.json
├── CLAUDE.md                 general rules + map of the folders
├── README.md
├── AGENTS.md                 stays at root (generic agent rules); points to apps/web/AGENTS.md for Next.js
├── package.json              workspace root: workspaces, shared dev tools, engines
├── package-lock.json
├── planning/                 PRD, sprint plan, backlog, testcases, tickets
├── specs/                    Spec Kit documents per ticket
├── supabase/                 database (shared by web and mobile)
├── scripts/                  repo-wide scripts (eslint hook, check-preview)
│
├── apps/
│   └── web/                  today's Next.js app
│       ├── src/
│       ├── tests/            Vitest unit tests
│       ├── CLAUDE.md         Next.js 16, Sentry, CSS Modules, sign-up notes
│       ├── .env.example
│       ├── next.config.ts, vitest.config.ts, tsconfig.json, eslint.config.mjs
│       ├── vercel.json
│       └── package.json
│
└── e2e/
    └── web/                  Playwright (created in ticket 2)
        ├── specs/ pages/ fixtures/ helpers/
        ├── playwright.config.ts
        ├── CLAUDE.md
        └── package.json
```

Later: `apps/mobile/` and `e2e/mobile/` (Maestro or Detox, not Playwright).

### Stays at the root, and why

| Item | Reason |
|---|---|
| `.github/` | GitHub only reads the root one. Use `paths:` filters per app. |
| `.specify/`, `specs/` | Spec Kit and the ticket skills expect the root. |
| `.claude/` | Hooks, settings and skills are only reliable at the root. Per-app rules go in nested `CLAUDE.md` files. |
| `supabase/` | One database for every app. |
| `planning/` | Product documents, not app code. |

## 3. Ticket 1: Move the web app to `apps/web`

One pull request. It must be one PR because CI, Vercel and the app move together; splitting would leave `main` red.

Do it on its own branch `tickets/<KEY>` with no feature work in flight. Wait until SCRUM-18 is merged.

### Steps

1. **Baseline.** On a clean `main`: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Note that all pass.
2. **Move files with `git mv`** (keeps history):
   - `src/`, `tests/`, `next.config.ts`, `vitest.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vercel.json`, `.env.example` to `apps/web/`
   - `AGENTS.md` is split: general rules stay at the root, the Next.js guide pointer goes to `apps/web/AGENTS.md`.
   - Do not move `.next/`, `node_modules/`, `next-env.d.ts` or `tsconfig.tsbuildinfo`; they are gitignored. Delete them at the old locations and let tools regenerate them.
3. **Split `package.json`.**
   - Root: `"private": true`, `"workspaces": ["apps/*", "e2e/*"]`, `engines`, and `supabase` as a devDependency (the CLI runs from the root). Root scripts forward to the workspace, for example `"dev": "npm run dev -w apps/web"`, so `npm run dev`, `npm test` and the other commands in CLAUDE.md keep working from the root.
   - `apps/web/package.json`: name `@tcgdane/web`, all app dependencies and scripts.
   - Regenerate `package-lock.json` once at the root with `npm install`.
4. **Fix path-dependent code.**
   - `apps/web/tests/backlog-sync.test.ts` reads `planning/` with `path.join(__dirname, "..", "planning", ...)`. Change to `"..", "..", "..", "planning"`. Check any other test that reads repo files outside the app.
   - `apps/web/tsconfig.json`: the `@/*` alias and `include` stay relative, so they should keep working. Verify.
   - `apps/web/next.config.ts`: if Next.js warns about the workspace root, set `outputFileTracingRoot` (read the guide in `node_modules/next/dist/docs/` first, as AGENTS.md requires).
5. **Fix the ESLint hook.** `scripts/eslint-hook.mjs` runs `npx eslint` from the repo root. Change it to run from the owning app (find the nearest `eslint.config.mjs` above the edited file) and pass the path relative to that folder. Test by editing a file in `apps/web/src` with a deliberate lint error.
6. **Update CI** (`.github/workflows/ci.yml`).
   - `checks` job: run the root scripts (they forward to `apps/web`), or use `-w apps/web`.
   - `database` job: unchanged, `supabase/` stays at the root.
   - Add `paths:` filters only if wanted; do not add them to required checks, or a skipped job blocks merging.
7. **Update scripts.** `scripts/check-preview.sh`: check for hard-coded paths. Likely none, but confirm.
8. **Update documentation.**
   - Root `CLAUDE.md`: new layout, commands, where things live. Move the "Current code" and Next.js-specific notes into `apps/web/CLAUDE.md` and keep the root file general. Keep it consistent with `.specify/memory/constitution.md`.
   - `README.md`: layout and commands.
   - `.env.example` paths mentioned in docs.
   - `planning/definition-of-done.md` and `.specify` templates: search for `src/`, `tests/` and `npm` commands with `Grep` and fix.
   - `specs/*` documents are history; do not edit them.
9. **Vercel (manual, dashboard).** Project Settings, General: set **Root Directory** to `apps/web`, and keep "Include source files outside of the Root Directory" on (needed for the root lockfile). This applies to the whole project, so `main` deploys break until this PR merges. Do it just before merging, check the PR preview deploys, then merge. If the preview fails, set the setting back.
10. **Verify** from a clean checkout:
    - `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run dev` (open `/`, `/sign-up`).
    - `npx supabase db start` and `npx supabase test db` still work from the root.
    - CI green, Vercel preview green (`scripts/check-preview.sh <PR>`).
11. **After merge.** Confirm the `main` deploy on Vercel. Delete nothing; branches are removed only by the owner.

### Acceptance criteria

- All commands in CLAUDE.md work from the repo root with the same names.
- CI and the Vercel preview are green; `main` deploys after merge.
- `git log --follow` still shows history for moved files.
- No file still refers to the old paths (`rg "src/" CLAUDE.md README.md` and similar checks are clean).
- Nothing about app behaviour changes.

### Risks

| Risk | Mitigation |
|---|---|
| Vercel build fails after the setting change | Change it right before merge; the previous value is `.` (root), so it is easy to revert. |
| Next.js picks the wrong workspace root | Set `outputFileTracingRoot`; check the build output. |
| Hook silently stops linting | Step 5 test with a deliberate error. |
| Lockfile churn changes versions | Do not bump versions in this PR; review the lockfile diff. |
| Required status check names change | Keep job names `checks` and `database`. |

Estimate: 3 points.

## 4. Ticket 2: Add Playwright in `e2e/web`

Depends on ticket 1.

### Steps

1. Create `e2e/web/package.json` (`@tcgdane/e2e-web`) with `@playwright/test` as a devDependency; add the root script `e2e` forwarding to it.
2. Add `e2e/web/playwright.config.ts`: `testDir: "./specs"`, `baseURL` from `E2E_BASE_URL` (default `http://localhost:3000`), `webServer` that starts the app (`npm run dev -w apps/web` locally, build and start in CI), `trace: "on-first-retry"`, `screenshot: "only-on-failure"`, Chromium project only.
3. Create the folders `specs/`, `pages/`, `fixtures/`, `helpers/` with one page object (sign-up page) and one working spec (sign-up validation, no email needed).
4. Add `e2e/web/CLAUDE.md`: naming (test titles start with the manual test case ID from `planning/testcases/`), how to run, rules for test data.
5. `.gitignore`: `playwright-report/`, `test-results/`, `e2e/**/.auth/`.
6. Add `.env.example` entries for `E2E_BASE_URL` and the local Supabase values the email helper will need.
7. CI: new job `e2e-web` (separate from `checks`): checkout, Node 24, `npm ci`, `npx playwright install --with-deps chromium`, `npx supabase db start`, run the tests, upload `playwright-report/` on failure. Not a required check until it is stable.
8. Update root `CLAUDE.md` and `README.md` with the commands.
9. Verify: the spec passes locally and in CI; a deliberately broken assertion fails the job (temporary, as CLAUDE.md describes, then undone).

### Acceptance criteria

- `npm run e2e` runs the sample spec from the repo root.
- CI shows a separate `e2e-web` job with report artifacts on failure.
- Vitest does not pick up Playwright files, and Playwright does not pick up Vitest files.

Estimate: 3 points.

## 5. Ticket breakdown

| # | Jira | Title | Depends on | Points |
|---|---|---|---|---|
| 1 | SCRUM-47 | Restructure the repository into `apps/web` and npm workspaces | SCRUM-18 (merged) | 3 |
| 2 | SCRUM-48 | Add Playwright end-to-end project `e2e/web` with a CI job | SCRUM-47 | 3 |

Both are in sprint S1, under epic SCRUM-5, created 2026-12-12. SCRUM-47 blocks SCRUM-48.

Optional, not needed now:

- **3. Email-link sign-up end-to-end test** (local mailbox API, test-user cleanup). Create it when the sign-up spec is wanted; it needs the local Supabase mailbox.
- **4. Sign-in setup project** (saved login state). Only after sign-in is built.
- **5. Mobile folders** (`apps/mobile`, `e2e/mobile`). Only when mobile starts.

These are infrastructure tickets, not in the PRD backlog, so check `tests/backlog-sync.test.ts` before adding them to `planning/tcgdane-backlog.csv`; if they are tracked only in Jira, no CSV change is needed.

## 6. Decisions

Decided 2026-12-12 (the suggested defaults were chosen):

1. `AGENTS.md` stays at the root as a short file, with a pointer to the Next.js guide in `apps/web/`.
2. Vitest tests stay inside each app (`apps/web/tests/`).
3. Plain npm workspaces. No task runner (Turborepo or similar) until there are several apps.
