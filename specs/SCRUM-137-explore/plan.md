# Implementation Plan: Explore: all cards with filters, sort, pages and grid or list

**Spec**: [spec.md](spec.md)

## Constitution check

Pass: reads only; holdings are read under row-level security; no migration.

## Design

- `lib/explore/params.ts` (address), `lib/explore/query.ts` (one query).
- `loadOffers` in `lib/search/row-prices.ts`.
- `app/explore/page.tsx` with a GET form, tiles or rows, pagination.
