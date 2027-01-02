# Plan to move TCG Dane to Vibe Host (Option B)

Status: **Draft, waiting for the project owner's approval.** Dated 2026-12-21.
> **Update 2026-12-23:** the order of work changed to `planning/tcgdane-local-first-plan.md` (do everything locally, move to the host last). Phase 0 (Q1-Q6) moves to the end; the content of phases 1-6 is unchanged.
Basis: the page https://www.matbao.net/hosting/vibe-hosting (read on 2026-12-21), the comparison of hobbyai and Collectr, and the current source code.
Convention: `[Observed]` means seen on the page or in the code; `[Inferred]` means a guess; `[Unknown]` means no information yet.

## 1. Decisions of the project owner

- Use the stack from section 2 of the comparison: Next.js, Tailwind, PostgreSQL, Redis (later), Cloudflare, R2, GitHub Actions, Sentry, analytics.
- Move **both the database and sign-in** to Vibe Host (Option B) and drop Supabase.
- Hosting: Vibe Host Basic plan (119,200 VND per month, promotional until 2026-12-31; the renewal price is not stated).
- The Rails direction was dropped (2026-12-21). The product requirements are in `planning/tcgdane-prd-v3.md`.

## 2. To confirm with MatBao first (using the 7-day trial)

These questions decide whether Option B can be built. Until they are answered, no line of code is written.

| # | Question | Why it matters |
|---|---|---|
| Q1 | Can the database account create roles, enable row-level security and install extensions (`pg_trgm`, `pgcrypto`, ...)? | The current schema uses RLS, its own roles and security definer functions. |
| Q2 | Does the database accept outside connections (GitHub Actions), and is there an IP allow-list? | The price, FX and catalog jobs run from GitHub Actions with the service role. |
| Q3 | Is there cron or a background worker on the host? | If so, the price job can run right on the host. |
| Q4 | Can the Node.js and PostgreSQL versions be chosen? (Node 24 and Postgres 16 or later are needed) | The repo requires Node 24. |
| Q5 | Renewal price, bandwidth and the database connection limit? | Not stated on the page. |
| Q6 | Can verification and password reset emails be sent (SMTP)? | Supabase sends them today. |

### Trial test results (2026-12-23)

Tested on a PostgreSQL 16 database created in the free trial (probe script run with `psql` through Docker).

| # | Result | Notes |
|---|---|---|
| Q1 | **Pass** `[Observed]` | The default database user is a superuser (`rolsuper`, `rolcreaterole`, `rolbypassrls` all true). Created the roles `anon`, `authenticated`, `service_role` (bypassrls), `app_auth` and a login role, and `grant` between roles worked. `pg_trgm` 1.6 and `pgcrypto` 1.3 installed. RLS with `set_config('app.user_id', ..., true)` returned exactly one row, and a `security definer` function ran. |
| Q2 | **Yes, but weak security** `[Observed]` | The "External connection" switch gives host `n4.vibehost.one`, port 30000, reachable from a personal machine. There is an IP allow-list, but an empty list accepts any address. The connection is **not encrypted** (no TLS; `sslmode=disable` is required). GitHub Actions uses wide, changing IP ranges, so an allow-list cannot lock it down; with an empty list the `service_role` password crosses the Internet in plain text. Preferred direction: run the price, FX and catalog jobs on the host (Q3), or ask MatBao about TLS. |
| Q3 | **Unknown** `[Unknown]` | A website must be running on the host before its cron/worker options appear. Check after buying. |
| Q4 | **Partial** `[Observed]` | PostgreSQL 14, 15 and 16 can be chosen (use 16; the version was 16.16). Redis 7.2 is available for later. Node.js: not chosen in the deploy wizard (see "After buying the plan" below); still to check on the first real deploy. |
| Q5 | **Partial** `[Observed]` | The database allows at most 100 connections. The Trial plan has 1 GB of storage shared across the account. A database is backed up only when linked to a website. Renewal price and bandwidth: unknown, see the price table under "Upgrade plan". |
| Q6 | **Unknown** `[Unknown]` | No SMTP setting seen. Ask MatBao whether ports 465/587 are blocked; if they are, use an outside SMTP service. Check after buying. |

### After buying the plan (2026-12-23)

Seen in the dashboard and the "Deploy website" wizard of the owner's account. Nothing was deployed yet.

- **The plan bought is "Vibe Host Plus", not Basic** `[Observed]`: 1 core, 2 GB RAM, 20 GB storage, 10 services, shared by all websites. The price and the renewal price of Plus are not recorded yet; the owner confirms the plan and price (section 1 still says Basic).
- **Deploy sources** `[Observed]`: upload `.zip/.html/.htm` (max 512 MB), pasted HTML, GitHub (auto deploy on update), Git URL (branch and Git credentials for private repos) and Vercel (project URL and access token). A GitHub or Git URL source needs no zip.
- **Wizard fields** `[Observed]`: website name, an address `<name>.n4.tinhgon.xyz` (the real domain is added later), CPU (up to 1 core, default 0.3) and RAM (128 MB to 2 GB, default 512 MB; 4 GB is greyed out). Free SSL; a deploy takes 1 to 3 minutes. Each website uses one of the 10 services.
- **Not in the wizard** `[Observed]`: Node.js version, root directory, build and start commands, environment variables. Environment variables probably sit on the website's page after it exists `[Unknown]`.
- **Risks** `[Inferred]`: the repo is an npm workspace with the app in `apps/web`, so a build from the repo root may fail if the host cannot set a root directory; a Next.js build may need more than the default 512 MB (try 1 GB).
- **Still unknown** `[Unknown]`: Node 24 (Q4), cron or worker (Q3), SMTP (Q6), monorepo handling. They are checked on the first deploy of the `dev` branch as a dry run, while SCRUM-145 and SCRUM-146 are worked; the build log and the website page give the answers. Delete the test website afterwards if it is not kept.

Provisional conclusion: Q1 and Q2 do not block Option B, so there is no need to fall back to Option A. Three items remain to confirm after buying a plan: Q3, Q6 and Node 24 (Q4).

### Decisions of 2026-12-24 (SCRUM-145)

Given by the project owner.

- **Plan:** Vibe Host Plus is confirmed (replaces Basic in section 1). Its price and renewal price are not recorded yet `[Unknown]`.
- **Database and sign-in** both move to the host; Q1 passed.
- **Daily jobs:** on the host if it has cron or a worker (Q3). If not, ask MatBao to enable TLS and run them from GitHub Actions. If neither works, use a free-tier managed PostgreSQL with TLS. Note for C-01: the jobs refuse a database that is not on `localhost` without `sslmode=verify-full`, so running them on the host against an internal address needs a change.
- **Email:** Resend first, on its free tier: 3,000 a month, 100 a day, 3 domains; `smtp.resend.com`, ports 25, 465, 587, 2465, 2587 `[Observed]` on resend.com on 2026-12-24. A verified domain is needed to send to anyone but the account owner; it is needed before the cutover.

### Q1-Q6 as of 2026-12-24

| # | Mark | Answer |
|---|---|---|
| Q1 | `[Observed]` | Pass. |
| Q2 | `[Observed]` | Outside access works, without TLS. |
| Q3 | `[Unknown]` | Seen only once a website exists. |
| Q4 | `[Observed]` PostgreSQL 16; `[Unknown]` Node 24 | Node is not chosen in the deploy wizard. |
| Q5 | `[Observed]` 100 connections; `[Unknown]` price, renewal price, bandwidth | |
| Q6 | `[Unknown]` | Whether the host lets the app reach ports 465 and 587. |

The dry run that answers the rest is in `planning/vibehost-dry-run-steps.md`. A root `npm ci`, `npm run build` and `npm start` work on a clean copy with no local settings `[Observed]`.

### First deploy and decisions of 2026-12-25 (SCRUM-146)

Read from the owner's dashboard. All `[Observed]`.

- **Q3:** no cron or background worker on the website's pages or in the menu (the templates page was not opened).
- **Build:** the host detects the subfolder `apps/web` and builds only that. It found no lock file (versions not pinned) and used Node 22.19.0. SCRUM-158 added `apps/web/.nvmrc` and SCRUM-146 added `apps/web/package-lock.json`; whether the next build uses them is `[Unknown]` until the redeploy.
- **Database:** has an internal address for websites on the host. Outside access is a switch with an IP list, without TLS. Daily backups can be restored and downloaded from the dashboard; a restore is not tried yet.
- **Q6:** the dry-run site sent mail through Resend on port 465 (SCRUM-155).

Decided by the owner:

- **Daily jobs:** GitHub Actions calls a protected HTTPS address in the app, which runs the price and rate job over the internal database address. This replaces "GitHub Actions with TLS" of 2026-12-24. The web app therefore holds the jobs login; only that job uses it. A plain connection is allowed to one host only (`JOB_DATABASE_PLAIN_HOST`).
- **Deploy:** the owner runs `planning/vibehost-deploy-steps.md`. Restore date and steps: not done yet.

## 3. Work to do

| Phase | Work | Notes |
|---|---|---|
| 0 | Answer Q1-Q6, and set up a blank Next.js app and a Postgres on the trial | Gate. |
| 1 | Database | Rebuild the schema from the 17 migrations in `supabase/migrations/`. Replace `auth.users` with the app's own user table. Replace `auth.uid()` with a function that reads the user id from the connection session settings, to keep RLS and the data isolation tests. Create the roles `anon`, `authenticated` and `service_role` ourselves if Q1 allows. |
| 2 | Data access layer | Replace `@supabase/supabase-js` and `@supabase/ssr` with a Postgres client (`postgres` or `pg`). 237 places in 58 files (most: `portfolio/actions.ts`, `dashboard-data.ts`, `add.ts`, `change.ts`). Much of the logic already lives in database functions, so it only needs to be called again. |
| 3 | Sign-in | Use Better Auth: Google, and email plus password with email verification (per N5, N9). Rewrite `sign-in`, `sign-up`, `forgot-password`, `reset-password`, `auth/confirm` and `proxy.ts`. Needs an email sending service (Q6). |
| 4 | Data jobs | Change `scripts/` and `src/lib/{catalog,prices,fx}` to connect to Postgres directly. Run from GitHub Actions if Q2 agrees, otherwise run on the host (Q3). |
| 5 | Testing | Run the pgTAP tests on a plain Docker Postgres, not with `supabase test db`. Rewrite the Vitest tests that mock Supabase (about 25 files). Fix the `database` job in CI. Keep at least the sign-in, data ownership and money calculation tests. |
| 6 | Interface | Add Tailwind and follow the hobbyai and Collectr layouts step by step. Do in parallel with or after phase 5. |
| 7 | Move | Import the repo from GitHub, set the environment variables, put Cloudflare in front of the domain, add analytics. Cut over when all tests are green. |

## 4. Risks

- **The 24 December date cannot be met for Option B.** Phases 1 to 5 replace the foundation of the app. Proposal: keep the current Vercel + Supabase version running as the fallback (as `CLAUDE.md` says) and set a new move date after phase 5.
- If Q1 or Q2 is answered "no", Option B is blocked. In that case go back to Option A (keep Supabase, move only the web app).
- Existing users are not moved (same as N10); Supabase passwords cannot be carried over. The project owner needs to confirm this is accepted.
- The promotion ends on 2026-12-31, and the price after that is unknown.
- Files the app writes at run time are not backed up: keep images on R2, not on the host disk.
- The host's database backup is on a schedule; a restore must be tried once before the cutover.

## 5. Not done yet

No code changed and no plan bought. `CLAUDE.md`, the constitution and the README are updated. After the project owner approves this plan, split the phases into tasks.
