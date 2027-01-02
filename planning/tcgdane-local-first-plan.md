# Local-first delivery plan: refactor and update TCG Dane

**Date:** 2026-12-23
**Status:** Draft until the owner approves `planning/tcgdane-prd-v4.md`.
**Replaces for sequencing:** `planning/vibehost-migration-plan.md` (its Q1-Q6 and its phases 1-5 are kept; its phase 0 gate moves to the end) and `planning/tcgdane-v3-sprint-plan.md` (its stories are kept; H-01 moves last and the UI stories are added).
**Principle (M1):** nothing in phases 0-7 needs Vibe Host, Cloudflare, R2 or a paid service. The old Vercel and Supabase app stays live and untouched until the cutover.

**Clarification from the owner (2026-12-23):** only the parts that live on the host come last: deploying the source code, the hosted database, the hosted API and the hosted images. Every feature (sign-in, catalog import, price updates, FX, collections, UI) is built and finished normally now, with local addresses. Every address and secret is an environment variable (`DATABASE_URL`, `APP_URL`, `AUTH_URL`, `STORAGE_URL`, mail host), so moving to the host later means changing those values, not changing code. Phase 8 is therefore only: deploy the code, create the host database and load the local dump, set the host's environment variables, switch images to R2, put Cloudflare and the domain in front.

Points are Fibonacci, 1 point is about 1 hour of focused work (as in the v3 sprint plan). No dates: each phase ends with a check, and the next starts when the check passes. Total is a guess of about 120 points; re-measure after phase 2.

## Phase map

| Phase | Goal | Points | Ends when |
|---|---|---|---|
| 0 | Local environment | 5 | One command gives an empty Postgres and a dev inbox; app starts |
| 1 | Database on plain Postgres | 10 | pgTAP green on a plain container |
| 2 | Data access layer | 15 | No `@supabase/*` import in `apps/web/src` |
| 3 | Sign-in | 10 | Sign-up, verify, sign-in, reset work locally |
| 4 | Data jobs, backfill, image storage | 10 | Jobs fill the local database; images served locally |
| 5 | Tests and CI | 10 | Green on a clean checkout and in CI |
| 6 | Interface redesign (hobbyai and Collectr) | 45 | Every L-feature at 360px and 1440px |
| 7 | Local acceptance | 5 | PRD v4 section 7 "Ready to deploy" all true |
| 8 | Host gate, deploy, cutover | 13 | Domain switched; old app kept as fallback |

Phases 3, 4 and 5 can overlap once phase 2 is done. Phase 6 starts when phase 2 is done and its first story (tokens and shell) can run next to phase 3. Do not start phase 6 pages that read data before the data they read has moved in phase 2.

---

## Phase 0: local environment (5 pts)

**LF-01 Docker Postgres, dev inbox, env template** (3, Must)
- `docker-compose.yml` at the root: PostgreSQL 16 and a local mail inbox (Mailpit). One command up, one command down, `down -v` for a clean slate.
- `apps/web/.env.example` gets the new names (database URL, auth secret, Google client id, mail host, storage mode). Values go in `.env.local`; nothing is committed.
- `npm run db:up`, `db:reset` and `db:psql` in the root `package.json`.
- Done when: a fresh clone reaches an empty database and the app's home page with two commands.

**LF-02 Branch and ticket set-up** (2, Must)
- Create the Jira stories for this plan from the tables below (use `create-jira-ticket` per story or `import-backlog-into-jira` for the whole set after the owner approves). Keys are assigned then.
- `planning/tcgdane-v3-backlog.csv` and the v3 sprint plan are marked superseded for sequencing; the root `CLAUDE.md` points to PRD v4.

## Phase 1: database on plain Postgres (10 pts)

**D-01 Schema from empty on plain Postgres** (8, Must) — from v3
- The 17 migrations in `supabase/migrations/` are moved to a neutral folder (for example `db/migrations/`), run by a small runner (or `node-pg-migrate`), not by the Supabase CLI. The old folder stays until the fallback is retired, because the old app is built from it.
- `auth.users` is replaced by the app's own `app_user` table (the shape Better Auth needs); the trigger that creates a profile and the portfolio "Main" moves to it.
- `auth.uid()` is replaced by `app.current_user_id()`, which reads a setting set per connection (`set_config('app.user_id', ..., true)` inside a transaction).
- Roles `anon`, `authenticated`, `service_role` are created by migration; row-level security stays on every table; the "every new table needs revoke, grants, RLS and a policy" rule and `access_coverage.test.sql` stay.
- Extensions limited to `pg_trgm` and `pgcrypto`; if a migration needs another, record it as a Q1 item.
- Done when: `db:reset` builds everything and the pgTAP tests (ownership, access coverage, holdings) pass against the plain container.

**D-03 Dump and restore drill** (2, Should)
- Dump the local database and restore it into an empty one. This is the rehearsal for the host backup check in phase 8.

## Phase 2: data access layer (15 pts)

**D-02 Replace the Supabase client with a Postgres client** (13, Must) — from v3
- One module `src/lib/db/` with a pool and `withUser(userId, fn)`: it opens a transaction, sets `app.user_id` and the role `authenticated`, and runs the query so row-level security decides. A second helper `asService(fn)` is for jobs only.
- Move one area at a time and run its tests after each: (1) catalog reads and search (`list_sets`, `list_set_cards`, `search_cards`, card page), (2) currency and FX, (3) portfolios, (4) holdings (`portfolio/actions.ts`, `add.ts`, `change.ts`), (5) dashboard data, (6) account deletion and profile.
- Re-estimate after the first 15 files.
- Money rules (D19) and "a dash for a missing price" do not change; their tests are the safety net.
- Done when: no import of `@supabase/supabase-js` or `@supabase/ssr` remains in `apps/web/src`, and `npm test` passes.

**D-04 Search under 1 second** (2, Should)
- Measure `search_cards` on the local catalog (the existing `search:bench` script, pointed at the local database) and fix it if p95 is 500 ms or more. This answers bug B5.

## Phase 3: sign-in (10 pts)

**A-01 Better Auth** (8, Must) — from v3
- Email and password with verification (N9); Google (N5). Password reset by email; one account per verified email.
- Rewrite `sign-in`, `sign-up`, `forgot-password`, `reset-password`, `auth/confirm` and `src/proxy.ts`. Keep what works today: the `pw-reset` cookie behaviour, the return-to-the-same-card rule, the neutral answer on forgot-password, the 8-character password rule.
- Emails go to the local inbox. Google works once the owner's client id is in `.env.local`; until then it is hidden or disabled, and the email path is the tested one.
- Each private page and action still checks the user itself (`proxy.ts` does not protect pages).
- Done when: sign-up, verify through the inbox, sign-in, sign-out, reset, and "guest adds a card, signs in, returns to that card" all work locally.

**A-02 Account deletion on the new auth** (2, Must)
- L13 account deletion removes the user and their rows; a pgTAP test proves it.

## Phase 4: data jobs, backfill, images (10 pts)

**J-01 Jobs on the local database** (4, Must) — from v3
- `import:catalog`, `ingest:prices`, `ingest:fx` connect to Postgres directly with the service role. Scripts keep relative `.ts` imports.
- The `Prices` workflow gets a database URL secret later (phase 8); locally the commands are run by hand.

**J-03 Price history backfill (P-07)** (3, Must)
- A one-time script downloads TCGCSV daily archives from 2024-02-08, slowly (a pause between files, custom User-Agent, resumable, stores `source`). Run once against the local database; the dump from D-03 can then seed the host so the archive is not downloaded twice.

**J-02 Storage adapter and local images** (3, Should) — from v3
- `storage.put/url` with a local-folder backend (served by the app) and an R2 backend written but only switched on at deploy. Card and set images are copied once; pages never call outside image hosts. Fix bug B4 (rows with no image) with a placeholder.

## Phase 5: tests and CI (10 pts)

**T-01 Tests and CI on plain Postgres** (8, Must) — from v3
- Rewrite or delete the Vitest files that mock Supabase (about 25). Where possible test against the real local Postgres in a container instead of mocks.
- Required coverage: sign-in, data ownership (including a second user trying to read or write the first user's rows), money calculations (rounding to 1,000 VND, rate fallback, merge rule).
- CI `database` job runs pgTAP on a `postgres:16` service container. The `e2e-web` job starts Postgres and the dev inbox.
- Playwright (`e2e/web`): update the tests that depend on Supabase sign-in; keep the regression suite working.
- Done when: lint, type check, Vitest, pgTAP and Playwright are green locally and in CI.

**T-02 Update docs** (2, Must)
- `CLAUDE.md` (root and `apps/web`), `README.md`, `.env.example` and the constitution describe the new stack. `supabase/` stays only as long as the fallback app needs it.

## Phase 6: interface redesign (45 pts)

Order matters: each story ships one visible screen and is checked in the browser at 360px and 1440px. Use the short process (M10): acceptance criteria with a reference image from `planning/design/hobbyai-reference.md`, then lint, type check, tests, and an updated Playwright test.

| Story | Pts | What | Source |
|---|---|---|---|
| UI-01 Tailwind and tokens | 5 | Add Tailwind, Inter, tokens (colours, radii, type scale), base components: button, input, select, pills, segmented control, table, dialog, empty state. Remove CSS Modules page by page as screens are redone | hobbyai tokens |
| UI-02 App shell | 5 | Sidebar (Home, Explore, Sets, Portfolio, later Watchlist), breadcrumb, header search, currency menu, account menu; phone layout with a bottom or slide-out menu. Fixes B1, B2, B6 | hobbyai shell |
| UI-03 Card tile and list row | 5 | One tile component (image, name, number, set · rarity, price, change with ▲▼, add button) and the Collectr-style list row with quantity owned. Placeholder image. Fixes B3, B4 | both |
| UI-04 Explore | 8 | All cards grid; filters: name or number, set, rarity, has price, owned or not owned, has manual price; sort; pages; grid and list toggle; result count | both |
| UI-05 Card page | 8 | Image, title, printing tiles with prices, price box (price, 24h change, source, last updated, stale badge, add button), chart 1W / 1M / 3M / All with hover values, using the backfilled history | hobbyai |
| UI-06 Sets and set page | 5 | Logos grouped by era, code, count, date; set header and card grid | hobbyai |
| UI-07 Home | 5 | Greeting, large search, popular chips, collector totals, recommended grid; guest version without totals | hobbyai |
| UI-08 Collections and dashboard | 5 | Collections table (items, value, profit/loss), create, rename, delete, holdings table with edit, dashboard value chart, VND and USD | hobbyai, Collectr |
| UI-09 Sign-in screens | 2 | Style the sign-in, sign-up and reset pages; use the owner's mock UI if provided, else the plain layout in the new tokens | owner |
| UI-10 Analytics events | 2 | Page views and key actions (search, add, sign-up) with no personal data; the vendor is chosen at deploy, events go through one small wrapper | L14 |

Dark mode and the grid-density options are not in this phase.

## Phase 7: local acceptance (5 pts)

**Q-01 Acceptance run**
- Run the "Ready to deploy" list in PRD v4 section 7 on a clean checkout and a freshly reset database: sign up through the inbox, add a card, check the value in under 2 minutes; ownership tests; jobs and backfill; 360px and 1440px walk-through of every L-feature; search p95 under 500 ms locally.
- Run the full Playwright regression suite and the restore drill.
- Result recorded in `planning/` with the commit it was run on. Anything failing goes back to its phase.

## Phase 8: host gate, deploy, cutover (13 pts)

Only now is the host started (M9). Start the 7-day trial on the day phase 7 passes, so its clock is not spent early.

**H-01 Trial host: answer Q1-Q6, dry run** (3, Must)
- Q1-Q6 of the migration plan are answered in writing.
- The built app and the restored dump run on the trial host. If Q1 or Q2 fails, choose a managed Postgres for the database (same migrations, the connection string changes), and keep the web app on the host or elsewhere.
- The owner confirms N6, N7 and N11, or picks the fallback. The email sender is chosen here (Q6).

**C-01 Cutover** (5, Must) — from v3
- Environment variables entered by the owner in the host's secret settings.
- Backup restored once and checked; storage switched to R2; Cloudflare in front; Sentry and analytics on; the `Prices` workflow points at the host database (or runs on the host).
- Catalog pages answer in under 1 second from Vietnam; the 360px layout is checked on the real domain.
- Domain switched last. The Vercel and Supabase app stays ready as the fallback until the checks pass, then the owner decides when to retire it.

**C-02 Post-deploy** (5, Should)
- Google OAuth client for the real domain, error and uptime check, and the first week's price jobs watched.

---

## Rules while building

- Branch per story: `tickets/<KEY>` from `origin/dev`, a pull request into `dev`, merged when checks are green. Do not commit to `dev` or `main` directly.
- Never put keys in chat or the repository. The owner enters the Google client secret, auth secret and later host secrets.
- The old app's files (`supabase/`, Vercel settings) are not deleted until the cutover check passes.
- New tables keep the access rules (revoke, grants, RLS, policy, `public_read` list).
- After every phase, update the status line at the top of this file and the story table.

## Risks specific to this plan

1. **Phase 2 is the biggest unknown** (237 call sites). If the first 15 files take much more than planned, stop and re-plan instead of pushing the rest of the phases later.
2. **Phase 6 is large (45 points) and easy to polish forever.** Cut order: UI-10, UI-09 styling, UI-06, then the list view in UI-04. UI-01 to UI-05, UI-07 and UI-08 are the launch screens.
3. **Auth rewrite breaks private pages silently.** The ownership tests of phase 5 must run against the new sign-in before UI work reads user data.
4. **Local passes, host fails.** The dry run in H-01 is the check; do not buy beyond the trial before it passes.
5. **Promo price lapses on 2026-12-31.** Accepted; ask for the renewal price in H-01.

## What the owner needs to decide or provide

1. Approve PRD v4 (M3-M10 are Proposed) and this plan.
2. Provide the sign-in mock UI before UI-09, if one exists.
3. Create a Google OAuth client for `localhost` before the Google part of A-01 can be tested.
4. Keep Docker running locally (Docker 29 and Node 24 are already installed).
