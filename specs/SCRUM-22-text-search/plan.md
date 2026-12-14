# Implementation Plan: Text search (C-02)

**Branch**: `tickets/SCRUM-22` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-22-text-search/spec.md`

## Summary

A live search box in the top bar. Typing (200 ms pause, 2+ characters) calls a server route that runs one database function over the catalog (`product` joined to `card_set`) and returns up to 20 rows. A client component shows loading, results, no-results and error states. Recent searches live in the browser (localStorage), 10 at most. A script times 50+ queries to prove p95 under 500 ms.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19; SQL (Postgres via Supabase)

**Primary Dependencies**: existing `@supabase/ssr` server client; Postgres extension `unaccent` (available on the Supabase free tier). No new npm packages.

**Storage**: Postgres (read-only use of `product`, `card_set`); browser localStorage for recent searches. No new table.

**Testing**: Vitest (query cleaning, recent-search list, components via `renderToStaticMarkup`); pgTAP (search function); Playwright (later steps); a timing script.

**Target Platform**: Web, Vercel plus Supabase free tier

**Project Type**: web-app

**Performance Goals**: p95 server response under 500 ms for 50+ fixed queries on the imported catalog (about 20,000 cards)

**Constraints**: free tiers only; anonymous visitors can search; English only; no prices in rows (P-05)

**Scale/Scope**: about 20,000 products; one function, one route, one component, one helper module

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | Pass. No decision touched. |
| II MVP scope | Pass. Web, English, no trending, scanner or analytics event. |
| III Data model | Pass. Reads game → set → product; no schema change to tables. |
| IV Price data | Pass. No prices here. |
| V Money | Pass. No money. |
| VI Isolation | Pass. Only public catalog data is read; recent searches never leave the browser, so no new personal data. |
| VII Free tiers | Pass. One bundled extension, no new service. |

Post-design re-check: still passes. No deviations.

## Project Structure

```text
specs/SCRUM-22-text-search/    spec.md plan.md research.md data-model.md quickstart.md contracts/ tasks.md
supabase/migrations/<ts>_search_cards.sql        unaccent, search_text(), search_cards()
supabase/tests/database/search_cards.test.sql
apps/web/src/lib/search/query.ts                 clean and cap the query
apps/web/src/lib/search/recent.ts                recent searches in localStorage
apps/web/src/app/api/search/route.ts             GET /api/search?q=
apps/web/src/components/search/SearchBox.tsx     client component (box, panel, states)
apps/web/src/components/search/search.module.css
apps/web/src/components/shell/TopBar.tsx         swap the disabled box for SearchBox
apps/web/scripts/time-search.ts                  p50/p95 timing script
apps/web/tests/search/*.test.ts(x)
apps/web/CLAUDE.md                               document the feature
```

## Complexity Tracking

None.
