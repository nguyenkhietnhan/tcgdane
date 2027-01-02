# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## The stack and the move to Vibe Host

The code on `dev` is Next.js on **plain PostgreSQL** (schema in `db/`), sign-in with **Better Auth** in the app (email and password with verification, and Google when its client is set), mail to a **local inbox** (Mailpit) and images behind a **storage adapter** (a local folder now, Cloudflare R2 at deploy). It uses no Supabase. `main` still holds the older Supabase app, deployed on Vercel as the fallback until the move is done and checked; the owner updates `main`.

The product moves to the MatBao Vibe Host Basic plan. The plans are drafts until the owner approves them: `planning/tcgdane-local-first-plan.md` with `planning/tcgdane-prd-v4.md` (build locally, deploy last) and `planning/vibehost-migration-plan.md` (the host and its open questions Q1-Q6).

Rules for the move:
- Target stack: Next.js, Tailwind, PostgreSQL (and later Redis) on Vibe Host, Cloudflare in front, R2 for images, GitHub Actions for the daily jobs, Sentry, analytics. Buy nothing and do not depend on Vibe Host until the owner confirms and Q1 and Q2 (database roles and RLS, outside access for the jobs) are answered; if they fail, fall back to option A (keep Supabase, move only the web app).
- Every address and secret is an environment variable, so the move changes values, not code. Never put keys in chat or in the repository; the owner enters them in the host's secret settings.
- Sign-in at launch is Google or email and password with verification (N5, N9). Apple comes later. This replaces D16 (email only). Existing user data is not moved (N10).
- Keep the TypeScript catalog, price and FX jobs, and the money rules in "Design constraints" below. Automated tests must cover at least sign-in, data ownership and money calculations.

## Repository state

**TCG Dane** is a Pokémon TCG portfolio tracker modelled on Collectr. The repo holds the planning documents, the Next.js app (`apps/web/`), the database (`db/`) and the browser tests (`e2e/web/`). What is built, feature by feature, is described in `apps/web/CLAUDE.md`.

Commands (Node.js 24): `npm ci`, `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (Vitest, single run), `npm run e2e` (Playwright browser tests in `e2e/web`; first run `npx playwright install chromium`, and `npm run db:up`).

- After a dependency change also run `npm run lock:web` (SCRUM-146): the web host builds `apps/web` alone and installs from `apps/web/package-lock.json`, which npm workspaces ignore. A test fails when it falls behind.
- One Vitest file: `npm test -- tests/nav.test.ts` (the path is relative to `apps/web`).
- One Playwright folder or file: `npm run e2e -w @tcgdane/e2e-web -- tickets/SCRUM-30` (use this form to pass flags).
- Type check of the browser tests: `npm run typecheck -w @tcgdane/e2e-web` (neither `npm run typecheck` nor CI's type check covers them).
- Data jobs: `npm run import:catalog -- [--set <id>]...`, `npm run ingest:prices`, `npm run ingest:fx`, and once `npm run backfill:prices` (price history, about 2 to 4 GB of archives kept in `.cache/`). `npm run copy:images` copies card images and set logos into our storage; `npm run image:takedown` removes one for good (`planning/takedown-steps.md`). They write to the database in `JOB_DATABASE_URL` (locally the login `tcgdane_jobs`); check which one `apps/web/.env.local` names first.

Local services (need Docker): `npm run db:up` (`docker-compose.yml`: PostgreSQL 16 on 127.0.0.1:5432 and a Mailpit inbox, SMTP 1025, page http://localhost:8025), `npm run db:psql` (add `-- -c "..."` for one statement), `npm run db:down` (stop, keep data). `TCGDANE_DB_PORT`, `TCGDANE_SMTP_PORT` and `TCGDANE_INBOX_PORT` change the ports.

Database: `npm run db:reset` (empty the database, then apply `db/migrations` and the local login), `npm run db:migrate` (apply new files only), `npm run db:test` (pgTAP tests in `db/tests` on a throwaway database). `npm run db:seed` adds test data (20,000 cards, prices, rates) to the local database; `npm run time:search` checks search speed (p95 under 500 ms) against `DATABASE_URL`, else the local database. `npm run test:accounts` tests sign-in and ownership (two collectors) on a throwaway database; `npm test` skips those tests, so run it after changing `lib/auth-server`, `lib/db`, `lib/portfolio` or `db/`.

The `Regression` workflow (`.github/workflows/regression.yml`) runs the whole `e2e/web/regression` suite on every push to a `regression-*` branch (3 attempts per failing test, HTML report kept as an artifact); the `run-regression-test` skill drives it.

GitHub Actions (`ci.yml`) runs lint, type check and tests (not the build), plus a `database` job (pgTAP, the sign-in and ownership tests and the portfolio delete race check on PostgreSQL 16), on every pull request and push to `main`, plus an `e2e-web` job that runs the Playwright tests on the same database and inbox (not a required check; it is slow, so it does not run on pull requests, only on push to `main` and by hand with "Run workflow"). A push to `dev` runs none of them. Vercel deploys `main` and builds a preview per pull request. Finished tickets are merged into `dev` (see "Branches and commits"); `main` is updated from `dev` by the owner. Merge only when checks are green. Previews need a Vercel login; `scripts/check-preview.sh [PR number]` checks one from the terminal. Environment variable names go in `apps/web/.env.example`; values never get committed. Vercel's Root Directory is `apps/web`.

## Build versions (SCRUM-67)

`.github/workflows/release.yml` tags every push: `v<next>-dev.N` on `dev`, `v<next>` with a GitHub Release on `main` (patch plus one). For a minor or major release use `/run-regression-test latest minor` (or `major`), which asks no confirmation, or run the workflow by hand on `main` with `bump`. Read `planning/release-process.md` before releasing or changing the version logic (bump marker, deploy hooks, historical tags).

## Source of truth

- `planning/tcgdane-prd.md`: requirements of the first app (still the rules for its features). The **Decisions table (D1-D19)** at the top overrides anything else in the document, including older answers in section 14. Claims are tagged `[Observed]` or `[Inferred]`; keep that distinction when editing.
- `planning/vibehost-migration-plan.md`: the draft plan for moving to Vibe Host (see "Move to Vibe Host" above). Same `[Observed]` / `[Inferred]` rule.
- `planning/tcgdane-prd-v3.md`: requirements for the move to Vibe Host, with its own Decisions table (N1-N11). It wins over the v1 table where they differ (N5 replaces D16, N7 replaces D12). `Proposed` decisions (N6, N7, N11) are not binding. Same `[Observed]` / `[Inferred]` rule.
- `planning/tcgdane-prd-v4.md` and `planning/tcgdane-local-first-plan.md`: draft (2026-12-23) that builds everything locally first (Docker Postgres, local inbox, local images) and deploys to Vibe Host last. Where they differ from v3 or the migration plan on order of work, they win once the owner approves them; until then they are a draft.
- `planning/hobbyai-gap-analysis.md`: the survey of the reference product. Its Waves 0-3 are not a current plan.
- `planning/tcgdane-sprint-plan.md`: epics, stories with acceptance criteria, sprints, Definition of Done, cut order and risks. Where its MoSCoW differs from the PRD (H-07 price override is Must), the plan is newer.
- `planning/tcgdane-backlog.csv`: the backlog table in machine-readable form, used for Jira import. A change to a story's sprint, points, dependencies or status must be made in both this file and the sprint plan. `apps/web/tests/backlog-sync.test.ts` checks that they agree.
- `planning/definition-of-done.md`: what Done means, the six board columns, and how each item is checked. The constitution wins if they differ.

`README.md` summarizes the product, stack and sprint dates; update it when those change in the PRD or sprint plan.

`.specify/memory/constitution.md` holds the rules that specs, plans and code must follow. Keep this file consistent with it.

## Layout

npm workspace; run every command from the root, the root scripts forward to `apps/web`.

- `apps/web/`: the Next.js app (`src/`, `tests/`, config, `.env.example`). App-specific rules are in `apps/web/CLAUDE.md`; read it before changing app code. Local env values go in `apps/web/.env.local`.
- `db/`: the database on plain PostgreSQL (`migrations/`, `tests/`, `local/`, `docker/`).
- `supabase/`: migrations and pgTAP tests of the fallback app on `main`. Frozen: change nothing in it. The `supabase` CLI is a root dev dependency.
- `planning/`, `specs/`, `scripts/`, `.github/`, `.claude/`, `.specify/`: shared, at the root.
- `e2e/web/`: Playwright browser tests (SCRUM-48). Conventions are in `e2e/web/CLAUDE.md`; read it before adding a spec.
- Later: `apps/mobile`. The workspace patterns already cover `apps/*` and `e2e/*`.
- Paths in the rest of this file are from the repository root. Paths in `apps/web/CLAUDE.md` are from `apps/web/`.

## Database

The database is PostgreSQL 16, built from `db/`:

- Add a file to `db/migrations/` named `<yyyymmddhhmmss>_<name>.sql`; never edit one that is in `dev`. It runs in one transaction. Extensions are limited to `pg_trgm` and `pgcrypto`.
- Users are `public.app_user`; the signed-in user is `app.current_user_id()`, which reads `app.user_id` (`set_config('app.user_id', id, true)` in a transaction). The app logs in as `tcgdane_app` and switches to `anon`, `authenticated` or `app_auth` (sign-in only); the data jobs log in as `tcgdane_jobs` and switch to `service_role`.
- A new user gets a profile and a portfolio "Main" by trigger. Collectors read their own rows; saving needs a verified email.
- Every new table needs, in the same migration: `revoke all` from `anon` and `authenticated`, explicit grants (including to `service_role`), row-level security and a policy. `access_coverage.test.sql` fails otherwise; a table anyone may read must also be added to its `public_read` list.
- A table with a collector's rows must reference `app_user on delete cascade`, so that account deletion removes them.

`supabase/` belongs to the fallback app and is frozen.

## Architecture

- Catalog, price and FX data are written by scripts in `apps/web/scripts/` straight to PostgreSQL as `service_role` (`src/lib/jobs-db.ts`): TCGdex → `src/lib/catalog` (run by hand); TCGCSV → `src/lib/prices` and currency-api → `src/lib/fx` (the daily `Prices` workflow). Catalog and price rows go through database functions.
- Catalog, search and USD/VND rate reads use `readAsVisitor` (`apps/web/src/lib/db/`); collections use `withUser`, which runs a transaction as the signed-in collector; sign-in (Better Auth, `apps/web/src/lib/auth-server/`) uses its own role `app_auth`. Row-level security decides what is seen and changed. Set ordering and card search live in database functions (`list_sets`, `list_set_cards`, `search_cards`).
- Card images and set logos are copied to our storage (`apps/web/src/lib/storage/`, a local folder or R2); pages show only our copy.
- `apps/web/src/proxy.ts` refreshes the session but does not protect pages: each private page or action checks the user itself.
- Scripts run directly in Node, so they and the `src/lib` files they load use relative imports with a `.ts` suffix, not `@/`.

## Design constraints

Free tiers only until the owner confirms a hosting budget. The move and its hosting rules are above; the data, price and money rules in this section apply before and after it.

- Pokémon only at launch, but the schema stays game-agnostic: game → set → product → variant. Prices, holdings and watches attach to the **variant** (finish, language, grade), not the product.
- The catalog comes from TCGdex and prices from TCGCSV (daily TCGplayer prices), matched by TCGplayer product ID, behind a pluggable adapter (D18, `planning/decisions/D18-price-source.md`). TCGdex prices are the fallback. Call TCGCSV from a server job only, once a day, with a custom User-Agent. Every price point stores its `source`. Daily snapshots start on day one, because chart history is built from them.
- Market prices are stored in USD and converted to VND with a daily FX rate; VND displays rounded to the nearest 1,000. The UI is English only.
- User-entered amounts (cost per unit, price override) are stored in both USD and VND with the entered currency, converted at the purchase date's rate (override: the day it is set), or if that day has none, the nearest earlier date's rate (failing that, the nearest later one), and not re-converted when rates change. Holdings merge only when variant, condition, purchase date and cost all match (D19).
- A holding-level manual price override is the only way to represent Vietnam local prices.
- Row-level security isolates user data. The user profile has a `plan` field from the start, but the MVP has no billing or paywalls.
- Out of the launch: scanner, social features, native apps, Apple sign-in (after launch) and billing.
- A missing price shows a dash and is left out of profit/loss; prices older than 48 hours are marked stale; pages read only our own database, and images are copied to our own storage.

## Jira workflow

`.mcp.json` configures the Atlassian MCP server. The project skills in `.claude/skills/` cover the pipeline: `plan-prd-into-jira` (PRD to plan and CSV), `import-backlog-into-jira` (plan and CSV to Jira, with a dry run and approval before any write), `analyze-jira-ticket` (readiness report in `planning/tickets/<KEY>.md`), `create-jira-ticket` (one ticket from a rough note) and `write-pr-description`. `/run-ticket <KEY>` takes a ticket from analysis to merged into `dev`.

## Spec Kit

Tickets are built with the `speckit-*` skills (specify, plan, tasks, implement). Each ticket's documents live in `specs/<KEY>-<short-name>/`, for example `specs/SCRUM-16-app-shell-nav-sentry/`.

## Branches and commits

- `dev` is the integration branch: every ticket branch is created from `origin/dev` and its pull request targets `dev`. Nothing is committed to `dev` or `main` directly.
- One branch per ticket, named `tickets/<KEY>` (for example `tickets/SCRUM-13`). Do all of the ticket's work on it: code, docs, task ticks, fixes. Do not create extra branches such as `-wrap-up` or `-first-release`.
- To test that something fails (broken lint, type error, failing test or build), use a temporary local branch. Never push it, never commit its changes to the ticket branch and never open a pull request from it. Delete it as soon as the check is done (`git branch -D`), and switch back to the ticket branch.
- If a check needs CI or a Vercel preview to fail, break it on the ticket branch, watch the result, then undo it in a follow-up commit. Do not push a temporary branch.
- Commit messages: a short subject (`<KEY>: what changed`, about 60 characters) plus at most one or two lines of why, when it is not obvious. No long bodies.
- Never delete an existing branch, local or on GitHub, and do not use `--delete-branch` when closing or merging a pull request. Only the owner removes branches.
- Open one pull request per ticket from its branch, with base `dev`. Merge only when checks are green. To bring the branch up to date, merge `origin/dev` into it.

## Hooks

`.claude/settings.json` has a PostToolUse hook on `Write|Edit` that runs `scripts/eslint-hook.mjs`. It lints the JS/TS file Claude just wrote, running ESLint from the nearest folder that has an `eslint.config.mjs` (`apps/web`; files outside any app, such as `scripts/`, are skipped) and, on errors, blocks with the ESLint output so Claude fixes them before going on. Warnings do not block. Other file types are skipped.
