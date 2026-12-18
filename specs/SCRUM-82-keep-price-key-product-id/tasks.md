# Tasks: Keep a product ID that came from the source's prices

## Phase 1: User Story 1 - a price-named ID survives (P1)

- [X] T001 [US1] Vitest: expect `productIdFromPrice` in `apps/web/tests/catalog/map.test.ts` and `tcgplayer_id_from_price` in `apps/web/tests/catalog/writer.test.ts`
- [X] T002 [US1] Set `VariantRow.productIdFromPrice` in `apps/web/src/lib/catalog/map.ts` and send it in `apps/web/src/lib/catalog/writer.ts` (data-model.md)
- [X] T003 [US1] New migration in `supabase/migrations/` adding `variant.tcgplayer_id_from_price` (data-model.md `variant.tcgplayer_id_from_price`) and replacing `import_catalog_card` (contracts/database-function.md)
- [X] T004 [US1] pgTAP for keep, mark and import-twice in `supabase/tests/database/import_catalog.test.sql`

## Phase 2: User Story 2 - wrong IDs still removed (P2)

- [X] T005 [US2] pgTAP for clear, replace, unmark and later removal in `supabase/tests/database/import_catalog.test.sql`

## Phase 3: Polish

- [X] T006 Update the catalog import note in `apps/web/CLAUDE.md`
- [X] T007 Run lint, type check, unit tests and database tests (quickstart.md)

T001-T004 in order; T005 after T003.
