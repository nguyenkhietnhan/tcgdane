# Implementation Plan: Edit and remove holding

**Branch**: `tickets/SCRUM-32` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

## Summary

Per-holding Edit and Remove on `/portfolio/[id]`, through two server actions that write as the signed-in collector. No database change.

## Technical Context

TypeScript, Next.js 16 (App Router), React 19, Supabase with row-level security (update and delete already granted to verified collectors). Tests: Vitest; Playwright in `e2e/web`.

## Constitution Check

- V (money): conversion at the purchase date's rate, unchanged amounts never rewritten, unit tests. Pass.
- VI (isolation): writes run as the collector; row-level security decides. Pass.
- VII (simplicity): no new dependency, service or migration. Pass.
- II (scope), III, IV: unaffected. Pass.

## Structure (from `apps/web/`)

- `src/lib/portfolio/holding.ts`: share the quantity and cost parsing with adding; `parseEdit`.
- `src/lib/portfolio/change.ts`: conditional update and delete.
- `src/lib/portfolio/holdings.ts`: also read `cost_currency`.
- `src/app/portfolio/[id]/actions.ts`: `editHolding`, `removeHolding`.
- `src/components/portfolio/HoldingItems.tsx` (client): the list, edit form, confirmation, messages. `HoldingList.tsx` keeps the heading and total.
- `tests/portfolio/`: rules, writes, actions, components.
