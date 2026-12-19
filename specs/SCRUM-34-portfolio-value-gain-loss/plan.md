# Implementation Plan: Portfolio value and gain/loss

**Branch**: `tickets/SCRUM-34` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

## Summary

Compute line value and gain/loss from data the portfolio page already reads, and show them on `/portfolio/[id]`. No migration, no new query, no new dependency.

## Technical Context

TypeScript, Next.js 16, React 19, Supabase, Vitest, Playwright. Web app in `apps/web`.

## Constitution Check

- Money calculations have unit tests: pass (tasks T001, T002).
- Row-level security unchanged; the page reads only what it read before: pass.
- Market prices stay in USD; VND converted at today's rate, rounded to 1,000 for display; saved costs not re-converted (D19): pass.
- Free tiers, no new dependency: pass.

Re-check after design: pass.

## Structure

- `apps/web/src/lib/money.ts`: `formatVnd` rounds halves away from zero; `formatGain`.
- `apps/web/src/lib/portfolio/value.ts` (new): line values, line gain/loss, portfolio gain/loss.
- `apps/web/src/components/portfolio/HoldingList.tsx`: computes and formats; shows totals.
- `apps/web/src/components/portfolio/HoldingItems.tsx`: shows each holding's prepared text.
- `apps/web/tests/`: `money.test.ts`, `portfolio/value.test.ts`, `portfolio/holdings.test.tsx`.
