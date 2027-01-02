# Implementation Plan: SCRUM-128

**Stack**: Node 24 scripts, `pg`, PostgreSQL 16, Vitest, pgTAP. **Constitution check**: no money rules change, no secrets committed, access rules unchanged. Pass.

- `db/local/app_login.sql`: login `tcgdane_jobs` (noinherit, member of `service_role` only); pgTAP check.
- `apps/web/src/lib/jobs-db.ts`: `openJobDatabase(url)`, a one-connection pool with `-c role=service_role`, and the `Query` type.
- `createPgWriter`, `createPgStore`, `createPgFxStore` take a `Query` and replace the Supabase factories behind the same interfaces, calling the same database functions.
- `REQUIRED_SETTINGS = ["JOB_DATABASE_URL"]`; the three scripts and `prices.yml` use it.

**Check**: fake-query unit tests, then a real run (two sets, one price run, rates) against a freshly reset local database.
