# Implementation Plan: Card tile and list row with price, change and add button

**Spec**: [spec.md](spec.md)

## Constitution check

Pass: no schema or money rule change; the add uses the existing action.

## Design

- `components/cards/`: CardTile, CardRow, AddCardButton, shared parts.
- `quickAdd` server action reusing `addHolding`; `cardOffer` in `lib/search/price.ts`.
