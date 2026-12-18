# Implementation Plan: Keep a product ID that came from the source's prices

**Branch**: `tickets/SCRUM-82` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

Record on each variant that its TCGplayer product ID was named by the source's price keys, and never clear a recorded ID as another printing's.

## Technical Context

TypeScript (Node 24) import script and SQL (Supabase Postgres). Vitest and pgTAP. No new dependency, no new table. Free tiers unaffected.

## Constitution Check

Pass, before and after design: game-agnostic variant model (III, the mark is on the variant), no new provider dependency outside the catalog mapper (IV), no money math (V), no new user data, existing RLS and grants cover the column (VI), no new service (VII).

## Design

- `apps/web/src/lib/catalog/map.ts`: `VariantRow.productIdFromPrice` (true only when the ID came from `pricing.tcgplayer`).
- `apps/web/src/lib/catalog/writer.ts`: send `tcgplayer_id_from_price`.
- New migration: `variant.tcgplayer_id_from_price boolean not null default false`; replace `import_catalog_card` ([contract](contracts/database-function.md)).
- `apps/web/CLAUDE.md`: one clause in the catalog import note.

No structure changes and no complexity deviations.
