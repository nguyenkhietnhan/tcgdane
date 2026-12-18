# Implementation Plan: Price and change in search rows

**Branch**: `tickets/SCRUM-29` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

`GET /api/search` adds each card's row price (finish, current USD, USD one day earlier), the chosen currency and today's VND rate. The search panel formats and shows them. No migration and no new dependency.

## Technical Context

- **Stack**: TypeScript, Next.js 16, React 19, Supabase (PostgREST reads of public tables), Vitest, Playwright.
- **Storage**: existing `variant`, `price_check`, `price_point`, `fx_rate`; no schema change.
- **Performance**: search under 500 ms at p95 (C-02).
- **Scale**: at most 20 cards per search.

## Constitution Check

- Pass: prices attach to the variant (III); sources never mixed, adapter untouched (IV); USD stored, VND converted and rounded to 1,000, with unit tests (V); public data only, RLS unchanged (VI); free tier, no new parts (VII). Re-checked after design: pass.

## Structure

- `apps/web/src/lib/search/price.ts`: pick the row's variant and prices; format the change (pure).
- `apps/web/src/lib/search/row-prices.ts`: read them with the Supabase client.
- `apps/web/src/app/api/search/route.ts`: add prices, currency, rate; a failure leaves dashes.
- `apps/web/src/components/search/`: `SearchPanel`, `SearchBox`, `search.module.css`.
- `apps/web/tests/search/`: unit tests.
