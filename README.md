# TCG Dane

A portfolio tracker for Pokémon TCG collectors, modelled on the feature set of Collectr. It answers two questions: "What do I own?" and "What is it worth?"

## Status

The app is being rebuilt **locally first**: Next.js on plain PostgreSQL with sign-in in the app, deployed to the MatBao Vibe Host Basic plan last ([local-first plan](planning/tcgdane-local-first-plan.md), [migration plan](planning/vibehost-migration-plan.md); both drafts). On `dev`, sign-up with email verification, sign-in, password reset, account deletion, catalog search and set browsing, daily prices with history charts in USD or VND, and portfolios with cost, gain/loss, a manual price and a dashboard work locally. The older Next.js and Supabase app on `main` stays deployed on Vercel as the fallback.

## Development

Requires Node.js 24, npm and Docker. The repository is an npm workspace: the web app is in `apps/web/`, the database in `db/`, and the Playwright browser tests in `e2e/web/`. Run every command from the root; the root scripts forward to the app.

First run:

1. `npm ci`
2. `npm run db:up` (PostgreSQL 16 and a mail inbox at http://localhost:8025), then `npm run db:reset` (builds the schema from `db/migrations/`)
3. Copy `apps/web/.env.example` to `apps/web/.env.local` and set `DATABASE_URL`, `JOB_DATABASE_URL`, `APP_URL`, `BETTER_AUTH_SECRET`, `MAIL_HOST` and `MAIL_PORT` (the comments there give the local values). Real secrets are never committed.
4. `npm run db:seed` for test data, or `npm run import:catalog`, `npm run ingest:fx` and `npm run ingest:prices` for real data
5. `npm run dev` and open http://localhost:3000. Verification and reset emails arrive in the local inbox.

| Command | What it does |
|---|---|
| `npm run dev` / `npm run build` | Dev server / production build |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript check |
| `npm test` | Vitest, single run. Fails if no tests are found. |
| `npm run test:accounts` | Sign-in and ownership tests on a real, throwaway database |
| `npm run e2e` | Playwright browser tests (their own throwaway database; starts the app itself). Run `npx playwright install chromium` once first. |
| `npm run db:test` | Database (pgTAP) tests on a throwaway database |
| `npm run db:migrate` / `npm run db:psql` / `npm run db:down` | Apply new migrations / SQL prompt / stop the services, keeping the data |
| `npm run backfill:prices` | Price history since 2024-02-08 (needs 7-Zip; several GB) |
| `npm run copy:images` | Copy card images and set logos into our storage |

## Services

- **Database:** PostgreSQL 16. Tables and access rules (row-level security) are SQL migrations in `db/migrations/`, with tests in `db/tests/`.
- **Sign-in:** Better Auth inside the app: email and password with verification, and Google when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- **Mail:** SMTP from `MAIL_HOST`/`MAIL_PORT`; locally a Mailpit inbox.
- **Images:** a storage adapter: a local folder now, Cloudflare R2 (`STORAGE_MODE=r2`) at deploy.

## Delivery

- GitHub Actions (`.github/workflows/ci.yml`) runs lint, type check and tests and the database tests on every pull request and push to `main`; the Playwright tests (job `e2e-web`, not a required check) run on push to `main` and by hand.
- Vercel (free plan) deploys `main` (the fallback app) and gives each pull request a preview address. The Vercel project's Root Directory is `apps/web`, with source files outside the root directory included. A preview of the new app needs a database, which it does not have yet.
- Working rule: changes reach `dev` through a pull request and are merged only when the checks are green; the owner updates `main` from `dev`. GitHub's free plan cannot enforce this on a private repository, so it is a personal rule, not a technical block.
- Previews are behind Vercel login (Deployment Protection). To check one from the terminal, create a Protection Bypass for Automation secret in Vercel (Project Settings > Deployment Protection), put it in `.env.local` at the repository root (or in `apps/web/.env.local`) as `VERCEL_AUTOMATION_BYPASS_SECRET=...` (ignored by git), then run `scripts/check-preview.sh [PR number]`.

## Error monitoring

Errors in the browser and on the server are sent to Sentry (free plan), labelled `production`, `preview` or `development`. No user details, cookies, headers, request bodies or query strings are sent. Without a DSN nothing is sent, and the app builds and runs normally.

Setup:

1. Create a Sentry project (platform Next.js) and turn on "Prevent Storing of IP Addresses" in its Security & Privacy settings.
2. In the host's settings (Vercel: Preview and Production), add the variables below, then redeploy.

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | Sending errors |
| `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` | Optional: uploading source maps during the build, for readable stack traces |

## Product summary

- **Users:** collectors in the United States and Vietnam, with prices in USD or VND.
- **Platform:** responsive web app, English only. iOS and Android come later.
- **MVP:** email sign-up (and Google), Pokémon catalog search and set browsing, daily-updated prices with history charts, portfolios with cost basis and gain/loss, manual price override, a dashboard, and account deletion.
- **Not in the MVP:** card scanner, trade analyzer, social features, paid plan, other games, Apple sign-in.
- **Launch after the move (PRD v3 scope):** the same scope plus a home page, Explore with filters, sets with logos, and sign-in with Google or email and password (verified). Apple sign-in comes after launch. English Pokémon only, free for collectors, no data moved from the old app. After launch: watchlist, quick add, trending, sealed products, price alerts, Japanese catalog, email reports, public showcase, AI assistant connector.
- **Vietnam prices:** US market prices converted to VND. Local prices are entered with the manual override.

## Stack

**Now (on `dev`):** Next.js, PostgreSQL 16, Better Auth, a local mail inbox, local image storage, daily jobs on GitHub Actions, Sentry.

**At deploy:** the app and database on MatBao Vibe Host (Basic plan), Cloudflare in front, R2 for images, web analytics. It depends on answers from the host (migration plan section 2), and the budget (N7) is still proposed until the owner confirms it.

**Fallback (`main`):** Next.js on Vercel with Supabase.

All use the card catalog from [TCGdex](https://tcgdex.dev) and prices from [TCGCSV](https://tcgcsv.com), a daily mirror of TCGplayer prices.

## Timeline

One person, full time.

**Rebuild and move:** no dates yet. The phases are in the [local-first plan](planning/tcgdane-local-first-plan.md); the host trial and the cutover come last.

**First app sprints:**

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
