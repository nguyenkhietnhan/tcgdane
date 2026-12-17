# Implementation Plan: USD to VND and currency selector

**Branch**: `tickets/SCRUM-27` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

## Summary

A `fx_rate` table filled daily (with backfill) by a new job beside the price job; a USD/VND selector kept in a cookie and on the profile; money helpers (D19 lookup, conversion, VND rounding) for later tickets; a note on the card page.

## Technical Context

TypeScript, Next.js 16 (App Router, `cacheComponents`), React 19, Supabase (Postgres, auth), GitHub Actions, Vitest, pgTAP, Playwright. No new dependency. About 1,000 rates on the first run, one a day after.

## Constitution Check

- I, II: follows D1, D13, D15, D19; no amounts or other scope added. Pass.
- III, IV: no change to the catalog or price model; rates store their `source` and sit behind an adapter. Pass.
- V: USD stays stored; VND rounded to 1,000 on display only; D19 lookup and rounding have unit tests. Pass.
- VI: rates are public read, service-role write; the profile write uses the existing row-level policy. Pass.
- VII: free, keyless source (CC0); about 1,000 rows a year. Pass.

## Structure

- `supabase/migrations/<ts>_fx_rate.sql`, `supabase/tests/database/fx_rate.test.sql`
- `apps/web/src/lib/fx/` (`source.ts`, `currency-api.ts`, `ingest.ts`, `store.ts`, `rate.ts`), `apps/web/scripts/ingest-fx.ts`, script `ingest:fx`, step in `.github/workflows/prices.yml`
- `apps/web/src/lib/money.ts`, `apps/web/src/lib/currency.ts`, `apps/web/src/lib/currency-server.ts`
- `apps/web/src/app/currency-actions.ts`, `apps/web/src/components/shell/CurrencySelect.tsx`
- `TopBar.tsx`, `CardDetail.tsx`, `app/cards/[id]/page.tsx`
