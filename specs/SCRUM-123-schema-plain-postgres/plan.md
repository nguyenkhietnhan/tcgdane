# Implementation Plan: Database schema on plain PostgreSQL (D-01)

**Branch**: `tickets/SCRUM-123` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

## Summary

Copy the 16 Supabase migrations into `db/migrations/`, replace Supabase's parts with our own
(roles, `app.current_user_id()`, `public.app_user`), run them with a small Node runner, and run the
ported pgTAP tests with `pg_prove` inside a PostgreSQL 16 container.

## Technical Context

**Language/Version**: SQL (PostgreSQL 16); TypeScript on Node.js 24 (run directly)
**Primary Dependencies**: `pg` (new, free); Docker image `postgres:16` plus `postgresql-16-pgtap`
**Storage**: local PostgreSQL in Docker
**Testing**: pgTAP (`npm run db:test`), Vitest
**Target Platform**: developer computer (Windows), later any PostgreSQL 16 host
**Project Type**: web app (database layer only)
**Constraints**: no Supabase features; extensions only `pg_trgm`, `pgcrypto`; `supabase/` unchanged
**Scale/Scope**: 17 migration files, 17 test files, 2 scripts

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions | Pass with note: builds on PRD v4 M3-M4, still Proposed; agreed for this ticket (report section 9). The data model and money rules are unchanged. |
| III Variant-centric model, IV price source, V money | Pass: copied unchanged. |
| VI User data isolation | Pass: same policies, tested on plain Postgres; app login is not a superuser. |
| VII Budget, simplicity | Pass: one free library, no new service. |
| Stack | Pass: PostgreSQL, as planned. |

Re-checked after design: unchanged.

## Project Structure

```text
db/
├── docker/Dockerfile          # postgres:16 + pgTAP
├── local/app_login.sql        # local-only login role
├── migrations/                # 0 roles and users + the 16 copies
└── tests/                     # 16 ported pgTAP files + app_login
apps/web/
├── src/lib/db-migrate/        # runner logic (unit tested)
├── scripts/db-migrate.ts      # apply pending migrations
├── scripts/db-test.ts         # scratch database + pg_prove
└── tests/db-migrate.test.ts
docker-compose.yml, package.json, CLAUDE.md, apps/web/.env.example
```

**Structure Decision**: SQL at the root (`db/`, beside `supabase/`); code in `apps/web` so lint,
type check and Vitest cover it.
