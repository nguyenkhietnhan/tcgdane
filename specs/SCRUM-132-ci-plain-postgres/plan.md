# Implementation Plan: CI and browser tests on plain PostgreSQL

**Branch**: `tickets/SCRUM-132` | **Spec**: [spec.md](spec.md)

## Technical context

Node 24, `pg`, Playwright, Docker Compose (`db`: PostgreSQL 16 + pgTAP; `mail`: Mailpit), GitHub Actions.
No app code change is expected; no migration.

## Constitution check

Pass: ownership tests run in CI (VI), money tests stay (V), no new service or cost, no secrets (the database
password is the public development default).

## Design

1. `e2e/web/helpers/db.ts`: the one database client of the tests. Connects as the local superuser to
   `tcgdane_e2e` (`E2E_DATABASE_URL`, set by `run-e2e.mjs`). It offers the small request form the helpers
   already use (`call("GET|POST|PATCH|DELETE", "table?col=eq.x", body)`), translated to parameterised SQL with
   table and column names checked. Specs that call it stay as they are.
2. `helpers/account.ts`: insert `app_user` (verified) and its `credential` account with
   `hashPassword` from `better-auth/crypto`; delete the user afterwards (cascades).
3. `run-e2e.mjs`: recreate `tcgdane_e2e` from `db/migrations` and `db/local` (`apps/web/scripts/e2e-db.ts`),
   set `DATABASE_URL`, `JOB_DATABASE_URL`, `APP_URL`, `AUTH_URL`, `BETTER_AUTH_SECRET`, `MAIL_HOST`,
   `MAIL_PORT`, `STORAGE_MODE` for the app, then drop the database. It does this in CI too.
4. `ci.yml` `database`: `docker compose up -d --wait db`, `npm run db:test`, `npm run test:accounts`,
   `bash scripts/check-delete-portfolio-race.sh` (ported: `app_user`, `set_config('app.user_id', ...)`,
   on its own throwaway database).
5. `ci.yml` `e2e-web` and `regression.yml`: `docker compose up -d --wait`, then `npm run e2e`.

With `E2E_BASE_URL` set (an app already running), no database is created; `E2E_DATABASE_URL` must then name
the database that app reads.
