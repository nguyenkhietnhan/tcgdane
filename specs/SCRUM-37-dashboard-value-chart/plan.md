# Implementation Plan: Dashboard value chart

**Branch**: `tickets/SCRUM-37` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

## Summary

Add a dashboard above the portfolio list on `/portfolio`: total value and gain/loss over all holdings (the H-05 rules), and a client chart over a 181-day value series computed on the server from the saved price history. No migration, no new dependency.

## Technical Context

TypeScript, Next.js 16, React 19, Supabase, Vitest, Playwright. Web app in `apps/web`.

## Constitution Check

- Money calculations have unit tests: pass (`tests/portfolio/dashboard.test.ts`).
- Row-level security unchanged; the dashboard reads the collector's own holdings and public prices: pass.
- Market prices stay in USD; VND at today's rate, rounded to 1,000 for display only; saved dong not re-converted (D19): pass.
- Price history comes from the stored snapshots, per source, never mixed: pass.
- Free tiers, no new dependency: pass.

Re-check after design: pass.

## Structure (paths from `apps/web/src`)

- `lib/portfolio/dashboard.ts` (new, pure): total and gain (through `portfolioValue`), value series, checked days, first day with enough history.
- `lib/portfolio/dashboard-data.ts` (new): paged reads of all holdings, price points and price runs.
- `components/portfolio/Dashboard.tsx` (new): totals, gain/loss, empty and unavailable states.
- `components/portfolio/DashboardChart.tsx` (new, client): range picker, line, summary, "not enough history".
- `components/browse/PriceChart.tsx`: export its line helper so both charts draw alike.
- `app/portfolio/page.tsx`: read and show the dashboard above `PortfolioManager`.
- Tests in `apps/web/tests/portfolio/`.
