# Implementation Plan: Price Chart Shows Missed Days

**Branch**: `tickets/SCRUM-86` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

The price job records `(source, data date)` after a run with no failure. The card page reads those dates and the chart breaks its line over unchecked days.

## Technical Context

TypeScript, Next.js (app in `apps/web`), Supabase Postgres. Tests: Vitest, pgTAP, Playwright. One new table of about one row per day, well inside the free tier. No new dependency.

## Constitution Check

- IV (price data): every record stores its `source`; nothing depends on a provider outside the adapter. Pass.
- VI (access): the table is public read, written by the service role only, with row-level security. Pass.
- VII (free tiers): about 365 small rows a year. Pass.
- V (money): no amount changes. Pass.

Re-checked after design: pass.

## Design

1. Migration `price_run`: table and `record_price_run(p_source, p_date)` ([contracts](contracts/price-run.md), [data model](data-model.md)); add the table to `public_read` in `access_coverage.test.sql`; pgTAP `price_run.test.sql`.
2. Job: `PriceStore.recordRun`; `runIngest` calls it once at the end when `failures` is empty; a thrown error becomes a failure. The store swallows only `PGRST202`.
3. Card page: `getCard` reads `price_run` for the chosen sources, newest first, and swallows only `PGRST205`. `history.ts` puts `checked` (first recorded date, recorded dates within 180 days of the end) on `VariantPrice` and adds `checkedDays(price, series)`; `dailySeries` is unchanged, so search rows are too.
4. Chart: one polyline per run of checked days, a circle for a lone day; summary, lowest and highest from checked days.

## Structure

`supabase/migrations`, `supabase/tests/database`, `apps/web/src/lib/{prices,browse}`, `apps/web/src/components/browse`, `apps/web/tests`, `e2e/web`.
