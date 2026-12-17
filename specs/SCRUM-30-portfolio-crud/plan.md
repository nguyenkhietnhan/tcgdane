# Implementation Plan: Portfolio CRUD

**Branch**: `tickets/SCRUM-30` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

The `/portfolio` page lists a collector's portfolios and lets them create, rename and delete them. A migration marks the default portfolio and stops its owner deleting it.

## Technical Context

**Language/Version**: TypeScript, Node.js 24
**Primary Dependencies**: Next.js 16 (App Router, server actions), React 19, `@supabase/ssr`
**Storage**: Supabase Postgres; existing `portfolio` and `holding` tables, one new column
**Testing**: Vitest, pgTAP, Playwright
**Target Platform**: Vercel
**Project Type**: web application (`apps/web`, `supabase/`)
**Performance Goals**: none beyond page norms
**Constraints**: the app must work before the migration reaches the hosted database (FR-014); no limit on portfolios although one read returns at most 1,000 rows
**Scale/Scope**: one page, three actions

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | No conflict. |
| II MVP scope | In the MVP; no gating, English only. |
| III Data model | Holdings stay on variants; only `portfolio` changes. |
| IV Price data | Not touched. |
| V Money | No money shown or calculated. |
| VI Isolation | Row-level security kept; the delete policy gets stricter; grants narrowed. |
| VII Free tiers | No new service or dependency. |

Passes before and after design.

## Project Structure

```text
supabase/migrations/<ts>_default_portfolio.sql
supabase/tests/database/default_portfolio.test.sql
apps/web/src/lib/portfolio/{name,list}.ts
apps/web/src/app/portfolio/{page.tsx,actions.ts}
apps/web/src/components/portfolio/{PortfolioManager.tsx,portfolio.module.css}
apps/web/tests/portfolio/
```

## Complexity Tracking

None.
