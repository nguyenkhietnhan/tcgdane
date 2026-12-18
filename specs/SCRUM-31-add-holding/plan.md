# Implementation Plan: Add a holding

**Branch**: `tickets/SCRUM-31` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

## Summary

An "Add to portfolio" form on the card page saves a holding (merging per D19 through a database function), and a new private page `/portfolio/[id]` lists a portfolio's holdings with its total market value.

## Technical Context

- **Language**: TypeScript 5, Next.js 16 App Router (`cacheComponents`), React 19
- **Storage**: Supabase Postgres; existing `holding`, `portfolio`, `variant`, `price_check`, `price_point`, `fx_rate`
- **Testing**: Vitest (rules, rendering, action), pgTAP (function), Playwright
- **Constraints**: free tiers; row-level security; reads of at most 1,000 rows (`max_rows`)
- **Scale**: unlimited portfolios and holdings, so reads are paged

## Constitution Check

| Principle | Result |
|---|---|
| I, II decisions and scope | Pass: D19 followed; H-03 to H-07 left out |
| III variant-centric | Pass: holdings attach to the variant |
| IV price data | Pass: read only, one source per variant |
| V money | Pass: both currencies stored once; VND rounded for display; conversion, rounding and merge unit-tested |
| VI isolation | Pass: `security invoker` function, existing policies; no new table |
| VII free tiers | Pass: no new service or dependency |

Re-checked after design: unchanged.

## Project Structure

```text
supabase/migrations/<ts>_add_holding.sql      add_holding()
supabase/tests/database/add_holding.test.sql
apps/web/src/lib/portfolio/holding.ts         validation, conversion, match, total (pure)
apps/web/src/lib/portfolio/add.ts             save through the function, fallback without it
apps/web/src/lib/portfolio/holdings.ts        read one portfolio's holdings and prices
apps/web/src/app/cards/[id]/actions.ts        server action addHolding
apps/web/src/components/portfolio/AddHolding.tsx       server: who is asking
apps/web/src/components/portfolio/AddHoldingForm.tsx   client form
apps/web/src/components/portfolio/HoldingList.tsx
apps/web/src/app/portfolio/[id]/page.tsx
```
