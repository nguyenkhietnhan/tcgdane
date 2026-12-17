# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository state

Sprint 0 of **TCG Dane**, a Pokémon TCG portfolio tracker modelled on Collectr. The repo holds the planning documents and a Next.js app (in `apps/web/`) with CI (F-01), a navigation shell with placeholder pages and Sentry error monitoring (F-04). The database schema (F-02) is in `supabase/`. Email sign-up with verification (A-01) and sign-in, sign-out and password reset (A-02) are built. Sets browsing (C-03) and the card page (C-04), with market prices and a price history chart (P-04), are built. A script imports the Pokémon catalog from TCGdex (C-01): `npm run import:catalog -- [--set <id>]...` (see `apps/web/CLAUDE.md`). A daily job saves current prices from TCGCSV (P-01): `npm run ingest:prices`, run by the `Prices` workflow from `main`. The top bar switches USD and VND (P-03), and the same workflow saves the daily exchange rate (`npm run ingest:fx`).

Commands (Node.js 24): `npm ci`, `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (Vitest, single run), `npm run e2e` (Playwright browser tests in `e2e/web`; first run `npx playwright install chromium`). One test file: `npm test -- tests/nav.test.ts` (the path is relative to `apps/web`).

Database commands (need Docker): `npx supabase db start` (empty local database with all migrations), `npx supabase test db` (pgTAP tests), `npx supabase db reset` (rebuild after changing a migration). Without Docker, rely on the `database` CI job.

The `Regression` workflow (`.github/workflows/regression.yml`) runs the whole `e2e/web/regression` suite on every push to a `regression-*` branch (3 attempts per failing test, HTML report kept as an artifact); the `run-regression-test` skill drives it.

GitHub Actions runs lint, type check and tests (not the build), plus a `database` job that builds the database from empty and runs its tests, and an `e2e-web` job that runs the Playwright tests (not a required check until it is stable), on every pull request and push to `main`; Vercel deploys `main` and builds a preview per pull request. Finished tickets are merged into `dev` (see "Branches and commits"); `main` is updated from `dev` by the owner. Merge only when checks are green. Previews need a Vercel login; `scripts/check-preview.sh [PR number]` checks one from the terminal. Environment variable names go in `apps/web/.env.example`; values never get committed. Vercel's Root Directory is `apps/web`.

## Build versions (SCRUM-67)

- `.github/workflows/release.yml` tags every push. `dev`: `v<next>-dev.N` (N counts up from 1, no GitHub Release). `main`: `v<next>` and a GitHub Release (a stable tag is also made for a direct push to `main`). `<next>` is the highest stable tag (`vX.Y.Z` only, pre-release tags never count) with its patch plus one (a marked merge into `main` can raise the minor or major instead, see below), so after `v0.2.14` the dev builds are `v0.2.15-dev.1`, `-dev.2`, and the merge into `main` is `v0.2.15`. Nothing is committed; runs are serialized by a `concurrency` group; a re-run on a tagged commit creates no second tag.
- Sprint-end bump: release the regression as minor or major, `/run-regression-test latest minor` (or `major`). The skill does not ask for confirmation (the command is the approval); it merges once checks are green and ends the merge subject with `[bump:minor]` or `[bump:major]`. On a push to `main`, `release.yml` reads that marker from the end of the head commit's first line (anywhere else, or any other value, means patch), so the release is `v0.3.0` at once, with no patch tag first. The workflow can still be run by hand on `main` (Actions > Release > Run workflow) with `bump` = `minor` or `major`, which ignores the marker. On `dev` the input and the marker are ignored; dev builds follow the stable base (`v0.3.1-dev.1` after `v0.3.0`). The logic is `apps/web/src/lib/release/next-tag.ts`, run by `apps/web/scripts/next-version.ts`, tested in `apps/web/tests/release/`.
- The app shows the version in the footer and sends it as the Sentry `release`. `npm run build` runs `apps/web/scripts/build.ts`, which asks the GitHub API for the tag on `VERCEL_GIT_COMMIT_SHA` and sets `NEXT_PUBLIC_APP_VERSION`; with no tag or on any error it uses the 7-character commit SHA, and a local build shows `dev`.
- If the Vercel build started before the tag existed, the release job calls the branch's Vercel deploy hook. Create two hooks (Vercel > Project Settings > Git > Deploy Hooks: `main` and `dev`) and store them as the repository secrets `VERCEL_DEPLOY_HOOK_PROD` and `VERCEL_DEPLOY_HOOK_DEV`. Without them the step is skipped with a warning. Never print or commit the hook addresses.
- Historical tags (`v0.1.0` to `v0.2.14` and 19 pre-release tags) are created by hand: `bash scripts/backfill-version-tags.sh` prints the commands (a dry run); review them, then run them. The first automatic release needs `v0.2.14` to exist.

## Source of truth

- `planning/tcgdane-prd.md`: requirements. The **Decisions table (D1-D19)** at the top overrides anything else in the document, including older answers in section 14. Claims are tagged `[Observed]` or `[Inferred]`; keep that distinction when editing.
- `planning/tcgdane-sprint-plan.md`: epics, stories with acceptance criteria, sprints, Definition of Done, cut order and risks. Where its MoSCoW differs from the PRD (H-07 price override is Must), the plan is newer.
- `planning/tcgdane-backlog.csv`: the backlog table in machine-readable form, used for Jira import. A change to a story's sprint, points, dependencies or status must be made in both this file and the sprint plan. `apps/web/tests/backlog-sync.test.ts` checks that they agree.
- `planning/definition-of-done.md`: what Done means, the six board columns, and how each item is checked. The constitution wins if they differ.

`README.md` summarizes the product, stack and sprint dates; update it when those change in the PRD or sprint plan.

`.specify/memory/constitution.md` holds the rules that specs, plans and code must follow. Keep this file consistent with it.

## Layout

npm workspace; run every command from the root, the root scripts forward to `apps/web`.

- `apps/web/`: the Next.js app (`src/`, `tests/`, config, `.env.example`). App-specific rules are in `apps/web/CLAUDE.md`; read it before changing app code. Local env values go in `apps/web/.env.local`.
- `supabase/`: migrations and pgTAP tests. The `supabase` CLI is a root dev dependency.
- `planning/`, `specs/`, `scripts/`, `.github/`, `.claude/`, `.specify/`: shared, at the root.
- `e2e/web/`: Playwright browser tests (SCRUM-48). Conventions are in `e2e/web/CLAUDE.md`; read it before adding a spec.
- Later: `apps/mobile`. The workspace patterns already cover `apps/*` and `e2e/*`.
- Paths in the rest of this file are from the repository root. Paths in `apps/web/CLAUDE.md` are from `apps/web/`.

## Database

- `supabase/migrations/`: SQL migrations (catalog and prices, then collector data). Never edit one that has been applied to the hosted database; add a new one with `npx supabase migration new <name>`.
- A trigger on `auth.users` gives each new account a profile and a portfolio "Main". Policies on profile, portfolio, holding and watch let a collector read their own rows, but saving needs a verified email (`public.is_verified()`). Pgtap tests that insert users must set `email_confirmed_at` and clear the rows the trigger made.
- Every new table needs, in the same migration: `revoke all` from `anon` and `authenticated`, explicit grants (including to `service_role`), row-level security and a policy. `access_coverage.test.sql` fails otherwise; a table anyone may read must also be added to its `public_read` list.
- `supabase/tests/database/`: pgTAP tests. Who may do what is described in `specs/SCRUM-14-database-schema-v1/contracts/data-access.md`.

## Planned architecture

The stack is the PRD's suggestion, adopted by the sprint plan: Next.js on Vercel, Supabase (Postgres and email auth), a scheduled daily price job, Sentry. Free tiers only. The database schema exists, the app connects to Supabase Auth for sign-up, and the price job runs as a GitHub Actions schedule.

Constraints that shape the design:

- Pokémon only at launch, but the schema stays game-agnostic: game → set → product → variant. Prices, holdings and watches attach to the **variant** (finish, language, grade), not the product.
- The catalog comes from TCGdex and prices from TCGCSV (daily TCGplayer prices), matched by TCGplayer product ID, behind a pluggable adapter (D18, `planning/decisions/D18-price-source.md`). TCGdex prices are the fallback. Call TCGCSV from a server job only, once a day, with a custom User-Agent. Every price point stores its `source`. Daily snapshots start on day one, because chart history is built from them.
- Market prices are stored in USD and converted to VND with a daily FX rate; VND displays rounded to the nearest 1,000. The UI is English only.
- User-entered amounts (cost per unit, price override) are stored in both USD and VND with the entered currency, converted at the purchase date's rate (override: the day it is set), or if that day has none, the nearest earlier date's rate (failing that, the nearest later one), and not re-converted when rates change. Holdings merge only when variant, condition, purchase date and cost all match (D19).
- A holding-level manual price override is the only way to represent Vietnam local prices.
- Row-level security isolates user data. The user profile has a `plan` field from the start, but the MVP has no billing or paywalls.
- Out of the MVP: scanner, social features, native apps, Google/Apple sign-in.

## Jira workflow

`.mcp.json` configures the Atlassian MCP server. The project skills in `.claude/skills/` cover the pipeline: `plan-prd-into-jira` (PRD to plan and CSV), `import-backlog-into-jira` (plan and CSV to Jira, with a dry run and approval before any write), `analyze-jira-ticket` (readiness report in `planning/tickets/<KEY>.md`), and `write-pr-description`.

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
