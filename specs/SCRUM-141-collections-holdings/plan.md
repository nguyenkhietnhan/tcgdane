# Implementation Plan: SCRUM-141

Constitution check: pass (no schema change; reads through `withUser`; existing money rules; tests with the change).

- `lib/portfolio/figures.ts`: value and profit/loss per collection from `portfolioValue`.
- `PortfolioManager`, `HoldingItems`: tables that stack on a phone (`components/portfolio/table.tsx`).
