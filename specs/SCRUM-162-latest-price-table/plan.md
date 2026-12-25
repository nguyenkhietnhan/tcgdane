# Implementation Plan: Latest price table

**Branch**: `tickets/SCRUM-162` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

The Explore filter and price sort look up the newest point of about 32,000 variants in 7.6 million price points on each request. Keep that answer in a table, `latest_price`, maintained by database triggers, and read it from `apps/web/src/lib/explore/query.ts`.

## Technical Context

- **Language**: TypeScript (Next.js), SQL (PostgreSQL 16, no new extension)
- **Storage**: one new migration in `db/migrations`
- **Testing**: pgTAP (`db/tests`), Vitest
- **Performance goal**: priced card list under 1 s locally on the full history (SC-001)
- **Constraints**: visitor `statement_timeout` 3 s; price writers are `service_role` and superuser loads

## Constitution Check

- III variant-centric: the table is keyed by variant. PASS
- IV traceable prices: the row keeps its `source`; price history is untouched. PASS
- V money: amounts in USD, copied unchanged; displayed prices are read as before. PASS
- VI isolation: public catalog data only; RLS, read-only for visitors and collectors. PASS
- VII simplicity: no new service or dependency. PASS

Re-check after design: PASS.

## Project Structure

```text
db/migrations/20261226000000_latest_price.sql   # table, access, refresh function, triggers, initial fill
db/tests/latest_price.test.sql                  # new
db/tests/access_coverage.test.sql               # add to public_read
apps/web/src/lib/explore/query.ts               # PRICED reads latest_price
apps/web/tests/explore.test.ts                  # the query does not read the history
apps/web/CLAUDE.md                              # one line under Explore
planning/vibehost-deploy-steps.md               # migrate before redeploy
```

No contracts: no external interface changes.
