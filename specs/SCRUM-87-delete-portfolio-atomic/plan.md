# Implementation Plan: Delete a portfolio with the confirmed holding count

**Branch**: `tickets/SCRUM-87` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

Move the check-and-delete into one database function that locks the portfolio row, and call it from `deletePortfolio`.

## Technical Context

**Language/Version**: TypeScript (Node.js 24), Next.js 16; PL/pgSQL (Supabase Postgres)

**Primary Dependencies**: supabase-js (`rpc`), no new dependency

**Storage**: Postgres; one new function, no table change

**Testing**: pgTAP, a two-session shell check, Vitest, the existing Playwright specs

**Constraints**: row-level security must still decide; the hosted database is migrated by hand

**Scale/Scope**: one migration, one server action

## Constitution Check

- I, II, III, IV, V: not touched (no scope, model, price or money change).
- VI data isolation: the function is `security invoker`, so row-level security applies. Pass.
- VII simplicity: no new service or dependency. Pass.

Re-checked after design: no change.

## Project Structure

```text
supabase/migrations/<new>_delete_portfolio.sql
supabase/tests/database/delete_portfolio.test.sql
scripts/check-delete-portfolio-race.sh      # two sessions against the local database
.github/workflows/ci.yml                    # database job runs the check
apps/web/src/app/portfolio/actions.ts
apps/web/tests/portfolio/actions.test.ts
apps/web/CLAUDE.md
```

See [research.md](research.md), [data-model.md](data-model.md), [contracts/delete-portfolio.md](contracts/delete-portfolio.md), [quickstart.md](quickstart.md).
