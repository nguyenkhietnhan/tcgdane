# Implementation Plan: Sets browsing (C-03)

**Branch**: `tickets/SCRUM-23` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-23-sets-browsing/spec.md`

## Summary

Two public server-rendered pages: `/sets` (sets newest first, 24 per page) and `/sets/[code]` (the set's cards in natural number order, 24 per page). Page number is `?page=` and is validated; bad or out-of-range pages and unknown codes call `notFound()`. Two database functions do the ordering and the paging in SQL (natural number order and the total count cannot be done cleanly through the table API). Shared pieces: a page parser, a pagination component, a set row and a card tile.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router, `cacheComponents` on), React 19; SQL (Postgres via Supabase)

**Primary Dependencies**: existing `@supabase/ssr` server client. No new packages. Read `node_modules/next/dist/docs/` for dynamic data under `cacheComponents` (reading `searchParams` needs a Suspense boundary) before writing the pages.

**Storage**: Postgres, read-only (`card_set`, `product`). No new table. Two new functions (`security invoker`, so row-level security applies).

**Testing**: Vitest (page parser, pagination maths, components with `renderToStaticMarkup`); pgTAP (the two functions); Playwright later (TC-001 to TC-019).

**Target Platform**: Web, Vercel plus Supabase free tier

**Project Type**: web-app

**Performance Goals**: a set of 300 cards renders within 2 seconds on a normal connection (spec SC-003). Page size 24 keeps each query small.

**Constraints**: free tiers only; anonymous visitors can browse; English only; no prices on these pages.

**Scale/Scope**: about 200 sets, about 20,000 cards; 2 routes, 2 functions, 3 small components, 1 helper module.

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | Pass. No decision touched. |
| II MVP scope | Pass. Web, English, no scanner, social or billing. |
| III Data model | Pass. Reads game → set → product; no table change. |
| IV Price data | Pass. No prices here. |
| V Money | Pass. No money. |
| VI Isolation | Pass. Public catalog data only; no personal data. |
| VII Free tiers | Pass. No new service or dependency. |

Post-design re-check: still passes. No deviations.

## Project Structure

```text
specs/SCRUM-23-sets-browsing/    spec.md plan.md research.md data-model.md quickstart.md contracts/ tasks.md
supabase/migrations/<ts>_browse_sets.sql        list_sets(), list_set_cards()
supabase/tests/database/browse_sets.test.sql
apps/web/src/lib/browse/pagination.ts           PAGE_SIZE, parsePage, totalPages
apps/web/src/lib/browse/queries.ts              server calls: listSets, getSet, listSetCards
apps/web/src/app/sets/page.tsx                  sets list (replaces placeholder)
apps/web/src/app/sets/[code]/page.tsx           set page
apps/web/src/components/browse/Pagination.tsx   prev / next links
apps/web/src/components/browse/SetList.tsx      sets list
apps/web/src/components/browse/CardGrid.tsx     card tiles linking to /cards/<id>
apps/web/src/components/browse/browse.module.css
apps/web/tests/browse/*.test.ts(x)
apps/web/CLAUDE.md                              document the feature
```

## Complexity Tracking

None.
