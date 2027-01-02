# Implementation Plan: No "24h change" across unchecked days

**Branch**: `tickets/SCRUM-150` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

One function decides the previous day's price, using `checkedDays` (SCRUM-86); the card page and the row offer use it, and the row offer reads the recorded run days.

## Technical Context

TypeScript, Next.js; PostgreSQL 16; Vitest. No schema change, no new dependency.

## Constitution Check

Money rules: a price figure is withheld, never invented: pass. Tests for money calculations: pass. No new table or access rule: pass. Post-design: pass.

## Design

- `lib/browse/history.ts`: `previousUsd(price): number | null`, the day before `price.end`, or null when the history does not reach it or `checkedDays` says it was not checked.
- `lib/search/price.ts`: `PricedVariant.runs?`, passed to `variantPrice`; `rowPrice` uses `previousUsd`.
- `lib/search/row-prices.ts`: one query on `price_run` for the chosen sources: each source's first day and the days before the chosen last checks.
- `components/browse/CardView.tsx`: uses `previousUsd`.

No research, data-model or contract files: nothing unknown and no new data.
