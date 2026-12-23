# TCG Dane

A portfolio tracker for Pokémon TCG collectors, modelled on the feature set of Collectr. It answers two questions: "What do I own?" and "What is it worth?"

## Status

**Move to Vibe Host (planned, draft, 2026-12-21).** The Rails rebuild is dropped. The owner plans to keep Next.js and move it to the MatBao Vibe Host Basic plan, with PostgreSQL and sign-in moved off Supabase. The plan, its open questions for the host and its risks are in [planning/vibehost-migration-plan.md](planning/vibehost-migration-plan.md); no code has changed yet and the 2026-12-24 date no longer applies. Until the move is done, the Next.js and Supabase app described below stays deployed as the fallback, and the Development, Database, Delivery and Error monitoring sections describe that app only.

**Current Next.js app.** Work done so far: Sprint 0. The repo holds the product requirements, sprint plan and backlog, plus a Next.js app with CI (F-01, SCRUM-13), a navigation shell with placeholder pages and Sentry error monitoring (F-04, SCRUM-16), the database schema (F-02, SCRUM-14) and email sign-up with verification (A-01, SCRUM-18) and a script that imports the Pokémon catalog from TCGdex (C-01, SCRUM-21; `npm run import:catalog`). Sign-in, sign-out and password reset (A-02) are built too.

## Development

Requires Node.js 24 and npm. The repository is an npm workspace: the web app is in `apps/web/`, and `e2e/web/` holds the Playwright browser tests, and `supabase/`, `planning/`, `specs/` and `scripts/` stay at the root. Run every command from the root; the root scripts forward to the app.

| Command | What it does |
|---|---|
| `npm ci` | Install dependencies |
| `npm run dev` | Start the dev server at http://localhost:3000 |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check, no output files |
| `npm test` | Vitest, single run. Fails if no tests are found. |
| `npm run e2e` | Playwright browser tests in `e2e/web` (starts the app itself). Run `npx playwright install chromium` once first. |

For the local-first build (with Docker running): `npm run db:up` starts PostgreSQL 16 and a mail inbox (http://localhost:8025); with `npm run dev` that is the empty database and the home page. `npm run db:psql` opens a SQL prompt, `npm run db:down` stops both and keeps the data, `npm run db:reset` empties the database and builds the schema from `db/migrations/`, `npm run db:migrate` applies new migrations only, and `npm run db:test` runs the database tests in `db/tests/`. `npm run import:catalog`, `npm run ingest:prices` and `npm run ingest:fx` fill it with real data (set `JOB_DATABASE_URL`), or `npm run db:seed` adds test data; with `DATABASE_URL` set in `apps/web/.env.local` (see `apps/web/.env.example`), sets, cards and search come from this database. Sign-up and sign-in use this database and the mail inbox too (they also need `APP_URL`, `BETTER_AUTH_SECRET`, `MAIL_HOST` and `MAIL_PORT`). Collections still need Supabase, and portfolios and adding a card are unavailable on `dev` until they move.

Copy `apps/web/.env.example` to `apps/web/.env.local` for local values. Real secrets are never committed.

## Database

Supabase Postgres. Tables and access rules are SQL migrations in `supabase/migrations/`, with tests in `supabase/tests/database/`. Running them locally needs Docker:

| Command | What it does |
|---|---|
| `npx supabase db start` | Start an empty local database and apply all migrations |
| `npx supabase test db` | Run the database tests |
| `npx supabase db reset` | Rebuild from empty after changing a migration |

To apply new migrations to the hosted project: `npx supabase login`, `npx supabase link --project-ref <project ref>`, then `npx supabase db push --remote --dry-run` to preview and `npx supabase db push --remote` to apply. Without `--remote`, the command targets the local database.

## Delivery

- GitHub Actions (`.github/workflows/ci.yml`) runs lint, type check and tests, the database tests, and the Playwright browser tests (job `e2e-web`, not a required check until it is stable), on every pull request and push to `main`.
- Vercel (free plan) deploys `main` to production and gives each pull request a preview address. The Vercel project's Root Directory is `apps/web`, with source files outside the root directory included.
- Working rule: changes reach `main` through a pull request and are merged only when the checks are green. GitHub's free plan cannot enforce this on a private repository (branch protection and rulesets return a 403 asking for GitHub Pro), so it is a personal rule, not a technical block.
- Previews are behind Vercel login (Deployment Protection). To check one from the terminal, create a Protection Bypass for Automation secret in Vercel (Project Settings > Deployment Protection), put it in `.env.local` at the repository root (or in `apps/web/.env.local`) as `VERCEL_AUTOMATION_BYPASS_SECRET=...` (ignored by git; a fresh clone needs its own copy), then run `scripts/check-preview.sh [PR number]`. It finds the preview link on the pull request and checks for HTTP 200 and the page title.

## Error monitoring

Errors in the browser and on the server are sent to Sentry (free plan), labelled `production`, `preview` or `development`. No user details, cookies, headers, request bodies or query strings are sent. Without a DSN nothing is sent, and the app builds and runs normally.

Setup:

1. Create a Sentry project (platform Next.js) and turn on "Prevent Storing of IP Addresses" in its Security & Privacy settings.
2. In the Vercel project settings, add the variables below for Preview and Production, then redeploy.

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | Sending errors |
| `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` | Optional: uploading source maps during the build, for readable stack traces |

## Product summary

- **Users:** collectors in the United States and Vietnam, with prices in USD or VND.
- **Platform:** responsive web app, English only. iOS and Android come later.
- **MVP (current app):** email sign-up, Pokémon catalog search and set browsing, daily-updated prices with history charts, portfolios with cost basis and gain/loss, manual price override, a dashboard, and account deletion.
- **Not in the MVP (current app):** card scanner, trade analyzer, social features, paid plan, other games, Google and Apple sign-in.
- **Launch after the move (PRD v3 scope):** the same scope plus a home page, Explore with filters, sets with logos, and sign-in with Google or email and password (verified). Apple sign-in comes after launch. English Pokémon only, free for collectors, no data moved from the old app. After launch: watchlist, quick add, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector.
- **Vietnam prices:** US market prices converted to VND. Local prices are entered with the manual override.

## Stack

**Planned (after the move):** Next.js with Tailwind; PostgreSQL and the app on MatBao Vibe Host (Basic plan), with sign-in in the app (Google, or email and password); Cloudflare in front for DNS, TLS and caching; Cloudflare R2 for images; daily jobs on GitHub Actions; Sentry; web analytics. It depends on answers from the host (plan section 2), and the budget (N7) is still proposed until the owner confirms it.

**Current app:** Next.js on Vercel, Supabase (Postgres and email auth), a scheduled daily price job and Sentry, all on free tiers.

Both use the card catalog from [TCGdex](https://tcgdex.dev) and prices from [TCGCSV](https://tcgcsv.com), a daily mirror of TCGplayer prices.

## Timeline

One person, full time.

**Move to Vibe Host:** no dates yet. It starts with the 7-day trial to answer the host questions, then the phases in [the plan](planning/vibehost-migration-plan.md); the cutover date is set after the tests pass.

**Current app sprints:**

| Sprint | Version | Dates | Goal |
|---|---|---|---|
| S0 | v0.1.0 | Dec 7-11, 2026 | Deployed empty app, database schema, price source decided |
| S1 | v0.2.0 | Dec 14-25, 2026 | Sign up, sign in, search and browse the catalog |
| S2 | v0.3.0 | Dec 28, 2026 - Jan 8, 2027 | Daily prices in USD or VND with charts, portfolios |
| S3 | v0.4.0 | Jan 11-22, 2027 | Holdings, value and gain/loss, dashboard, price override |
| S4 | v0.5.0 | Jan 25 - Feb 5, 2027 | Compliance, testing, private beta with 20-50 users |

Each sprint ends in one Jira version (release). It ships only when its sprint goal and release criteria are met; see the sprint plan, section 5.

## Documents

- [Product requirements document](planning/tcgdane-prd.md) (current app)
- [Vibe Host migration plan](planning/vibehost-migration-plan.md) (draft)
- [Product requirements document v3](planning/tcgdane-prd-v3.md) (draft, for the move to Vibe Host)
- [Gap analysis against hobbyai.com](planning/hobbyai-gap-analysis.md)
- [Sprint plan](planning/tcgdane-sprint-plan.md)
- [Backlog (CSV)](planning/tcgdane-backlog.csv)
- [Definition of Done](planning/definition-of-done.md)
