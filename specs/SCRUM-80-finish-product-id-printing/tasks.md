# Tasks: Product ID of the plain printing only

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/database-function.md](contracts/database-function.md)

## Phase 1: User Story 1 - The plain printing or nothing (P1)

**Independent test**: `npm test -- tests/catalog`

- [X] T001 [US1] Add `subtype`, `size` and `foil` to `VariantDetail` in `apps/web/src/lib/catalog/tcgdex.ts`
- [X] T002 [US1] Add failing tests in `apps/web/tests/catalog/map.test.ts` for FR-001 to FR-005 and the spec's edge cases (stamped entry first, only other printings, two plain entries, old-set price keys, foil patterns, jumbo, 1st Edition and W Promo unchanged, no detailed entries)
- [X] T003 [US1] Implement the plain-printing rule and the `unlimited` price keys in `apps/web/src/lib/catalog/map.ts` (research.md decisions 1 and 2)

## Phase 2: User Story 2 - Importing again removes a wrong ID (P2)

**Independent test**: pgTAP `import_catalog.test.sql`; unit tests of the row sent to the database

- [X] T004 [US2] Add tests in `apps/web/tests/catalog/map.test.ts` for the rejected IDs (data-model.md `rejectedProductIds`) and in `apps/web/tests/catalog/writer.test.ts` that the writer sends `rejected_tcgplayer_product_ids`
- [X] T005 [US2] Report `rejectedProductIds` in `apps/web/src/lib/catalog/map.ts` and send it in `apps/web/src/lib/catalog/writer.ts` (data-model.md, contracts/database-function.md)
- [X] T006 [US2] New migration (`npx supabase migration new clear_other_printing_ids`) in `supabase/migrations/` replacing `import_catalog_card` per contracts/database-function.md
- [X] T007 [US2] Add pgTAP cases in `supabase/tests/database/import_catalog.test.sql`: rejected stored ID cleared, other stored ID kept, new ID wins, second run unchanged, saved price kept

## Phase 3: Polish

- [X] T008 Run `npm run lint`, `npm run typecheck`, `npm test` and, with Docker, the database tests
- [X] T009 Check the mapper on live TCGdex data for base1-5, neo1, gym1 and ex1: only the four known IDs change (SC-001, SC-002)

## Review fixes (round 1)

- [X] T011 Do not reject the ID of a 1st-Edition-only entry in `apps/web/src/lib/catalog/map.ts`; test a re-import without pricing (FR-006)
- [X] T012 Count the other pattern foils of me02.5 as other printings in `apps/web/src/lib/catalog/map.ts` (FR-001)

## Manual (owner, not done by the run)

- [ ] T010 Apply the migration to the hosted database and import every loaded set again (quickstart.md), before `dev` is merged into `main` (FR-008, SC-003)

## Dependencies

T001 → T002 → T003 → T004 → T005; T006 → T007; T008 and T009 last; T010 after the merge.
