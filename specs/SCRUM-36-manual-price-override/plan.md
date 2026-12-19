# Implementation Plan: Manual price override

**Branch**: `tickets/SCRUM-36` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

## Summary

Use the `holding.override_*` columns that already exist. Read them with each holding, let them replace the market price in the value rules, and write them from the existing edit form. No migration.

## Technical Context

- **Language**: TypeScript, Next.js 16 (App Router), React 19
- **Storage**: Supabase Postgres; columns, completeness check, NaN check and row-level security exist
- **Testing**: Vitest (`apps/web/tests`), Playwright (`e2e/web`)
- **Constraints**: D19 (both currencies, rate of the day set), VND shown rounded to 1,000, free tiers
- **Unknowns**: none

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions, II Scope | Pass: D15, D19; Must story in the plan; no filter (H-08) |
| III Variant-centric | Pass: the override is on the holding, which points at a variant |
| IV Price data | Pass: market price data is untouched |
| V Money | Pass: both amounts and currency stored, converted at the day set, unit tests |
| VI Isolation | Pass: existing row-level security and verified-user check |
| VII Simplicity | Pass: no new dependency, no migration |

Re-checked after design: unchanged.

## Design

- `src/lib/portfolio/holdings.ts`: select `override_usd, override_vnd, override_currency`; `Holding.override: Cost | null`.
- `src/lib/portfolio/value.ts`: a line's value is the override amount in the shown currency times quantity when set, else the converted market price. Total = converted sum of market-priced lines (as before) plus override lines. Gain/loss then follows from the value.
- `src/lib/portfolio/holding.ts`: `parseEdit` also parses `price` and `priceCurrency` with the cost rules (errors under `price`); `marketTotal` counts a holding as unpriced only without price and override.
- `src/lib/portfolio/change.ts`: `Shown.override`, `Edit.override_*`, and override filters on update and delete.
- `src/app/portfolio/[id]/actions.ts`: a changed price is converted at today's UTC date's rate; unchanged is not written; empty clears all three.
- `src/components/portfolio/HoldingItems.tsx`: "Price per unit (optional)" and "Price currency" in the edit form; "Manual price: <amount>" on the line.

## Project Structure

```text
specs/SCRUM-36-manual-price-override/   # spec, plan, research, data-model, contracts, quickstart, tasks
apps/web/src/lib/portfolio/             # holdings, value, holding, change
apps/web/src/app/portfolio/[id]/        # actions
apps/web/src/components/portfolio/      # HoldingItems, HoldingList
apps/web/tests/portfolio/               # unit tests
e2e/web/                                # browser tests
```
