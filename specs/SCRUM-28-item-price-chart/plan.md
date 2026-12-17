# Implementation Plan: Item price section and chart

**Branch**: `tickets/SCRUM-28` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

The card page's Prices section shows each variant's current market price in USD or VND and one history chart with the ranges 1D, 7D, 1M, 3M, 6M.

## Technical Context

TypeScript, Next.js 16 (App Router), React 19, Supabase Postgres (read only), CSS Modules. Tests: Vitest (`renderToStaticMarkup`, no DOM) and Playwright. No new dependency, no migration.

## Constitution Check

- I, II: in the MVP (plan P-04); English only. Pass.
- III: prices attach to the variant. Pass.
- IV: every point keeps its `source`; the source is chosen by newest check, no provider named. Pass.
- V: stored in USD, converted with the daily rate, VND rounded to 1,000 for display only; conversion and price choice have unit tests. No user-entered amounts. Pass.
- VI, VII: public data under existing row-level security; no new service. Pass.

## Design

- `src/lib/browse/history.ts` (pure, used by server and browser): choose a variant's source and current price, the ranges, the daily series and "enough history".
- `src/lib/browse/card.ts`: `getCard` also embeds `price_point` (newest first) and the source of each `price_check`.
- `src/app/cards/[id]/page.tsx`: with VND, read today's rate with `getUsdVndRate`; on failure report to Sentry and pass no rate.
- `src/components/browse/CardDetail.tsx`: amounts in the price lines, the unavailable message, the chart.
- `src/components/browse/PriceChart.tsx` (client): variant `select`, range radio buttons, an SVG line and a visible text summary.

## Project Structure

Single web app in `apps/web`; browser tests in `e2e/web`.
