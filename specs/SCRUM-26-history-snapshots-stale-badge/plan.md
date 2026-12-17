# Implementation Plan: History snapshots and stale badge

**Branch**: `tickets/SCRUM-26` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

The card page's Prices section lists every variant with its last updated date, a "Stale" badge when older than 48 hours, or "Insufficient data". Read-only: the data is already saved by P-01.

## Technical Context

- **Language/Version**: TypeScript, Node.js 24, Next.js 16 (App Router), React 19
- **Dependencies**: none new
- **Storage**: existing Supabase tables `variant`, `price_check` (public read). No migration.
- **Testing**: Vitest (rule, mapping, view), Playwright with seeded rows
- **Constraints**: the current time is read at request time (`await connection()`, as SCRUM-49)
- **Performance**: no extra query; `price_check` is embedded in the card query

## Constitution Check

| Principle | Result |
|---|---|
| II MVP scope | Pass: web, English only |
| III Variant-centric | Pass: freshness per variant |
| IV Traceable price data | Pass: nothing stored or deleted; newest check across sources, no provider named |
| V Money | Pass: no amounts shown |
| VI Isolation | Pass: public tables only, existing policies |
| VII Free tiers | Pass |

Re-checked after design: unchanged.

## Project Structure

```text
apps/web/src/lib/browse/freshness.ts       new: the 48-hour rule and date format
apps/web/src/lib/browse/card.ts            read price_check per variant
apps/web/src/components/browse/CardDetail.tsx, browse.module.css
apps/web/src/app/cards/[id]/page.tsx       pass the request time
apps/web/tests/browse/                     freshness.test.ts, card and CardDetail tests
e2e/web/helpers/browse-seed.ts             seed price checks and points
e2e/web/regression/card-detail/            update SCRUM-24 TC-004
apps/web/CLAUDE.md                         card page description
```
