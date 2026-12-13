---
description: "Task list for SCRUM-21 Pokémon catalog import"
---

# Tasks: Pokémon catalog import

**Input**: Design documents from `/specs/SCRUM-21-pokemon-catalog-import/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included. The ticket needs idempotency and failure proofs; test cases are in `planning/testcases/SCRUM-21_TestCases.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story from spec.md (US1 load the catalog, US2 variants, US3 re-run)
- Paths are from the repository root.

## Phase 1: Setup

- [X] T001 Allow `.ts` import suffixes by adding `"allowImportingTsExtensions": true` to `apps/web/tsconfig.json`, so the import script runs under Node without a build step (research decision 9)
- [X] T002 [P] Add the root script `"import:catalog": "npm run import:catalog -w @tcgdane/web"` to `package.json` and `"import:catalog": "node --env-file=.env.local scripts/import-catalog.ts"` to `apps/web/package.json`
- [X] T003 [P] Create the folders `apps/web/src/lib/catalog/`, `apps/web/scripts/` and `apps/web/tests/catalog/fixtures/`, and save recorded TCGdex JSON as fixtures: set list, set `base1`, cards `base1-4` and `sv03.5-001`, plus hand-made fixtures for a card with no image, no rarity, no product ID and no variant flags

## Phase 2: Foundational (blocks all stories)

- [X] T004 Add the migration `supabase/migrations/<timestamp>_import_catalog.sql` (create with `npx supabase migration new import_catalog`) defining `public.import_catalog_set` and `public.import_catalog_card` as in [database-function.md](contracts/database-function.md): security invoker, empty `search_path`, one transaction per card, upserts that rewrite only rows whose values differ, return `added` / `updated` / `unchanged`; `revoke all` on both functions from `public`, `anon`, `authenticated`; grant execute to `service_role`. Cite data-model.md `card_set.code`, `product.key`, `variant.finish`, `variant.language`, `variant.tcgplayer_product_id` for the identity and nullable rules
- [X] T005 [P] Write the pgTAP test `supabase/tests/database/import_catalog.test.sql`: card added, then `unchanged` on repeat, `updated` when rarity changes, a second variant added, an empty variant list raises and writes nothing, an unknown set raises, `anon` and `authenticated` cannot execute, `service_role` can
- [X] T006 [P] Implement the source client `apps/web/src/lib/catalog/tcgdex.ts`: types for the set list, set detail and card detail (research.md "Source shape"); `fetch` with a custom User-Agent, at least 100 ms between requests, up to 3 retries with growing wait on network errors, 429 and 5xx; a 404 is a failure without retry
- [X] T007 [P] Test the client in `apps/web/tests/catalog/tcgdex.test.ts` with a stubbed `fetch`: User-Agent sent, spacing respected (fake timers), retry then success, retry exhausted raises

**Checkpoint**: database function and source client ready.

## Phase 3: User Story 1 - Load the full catalog (P1)

**Goal**: sets and cards with set, number, rarity and image land in the database; the run prints a summary.

**Independent test**: run against an empty local database with `--set base1`; 102 cards stored with the source's values (TC-001, TC-006, TC-007, TC-008).

- [X] T008 [P] [US1] Implement set and card mapping in `apps/web/src/lib/catalog/map.ts`: set (`code`, `name`, `release_date`), card (`key` = card ID, `name`, `number` = `localId`, `rarity` or null, `image_url` = `{image}/high.webp` or null). Cite data-model.md `product.rarity`, `product.image_url`, `product.number`
- [X] T009 [P] [US1] Test the mapping in `apps/web/tests/catalog/map.test.ts`: normal card, no image gives null, no rarity gives null
- [X] T010 [US1] Implement the writer `apps/web/src/lib/catalog/writer.ts`: a service-role Supabase client (never `NEXT_PUBLIC_` for the key) calling `import_catalog_set` and `import_catalog_card`, returning the outcome word or an error
- [X] T011 [US1] Implement the run in `apps/web/src/lib/catalog/import.ts`: list sets, fetch each set detail, skip sets whose `serie.id` is `tcgp` (Pocket), upsert the set, fetch each card in it, map and write it, count outcomes per set and in total, count cards lacking image, rarity or product ID, keep going after a failed set or card and record it with its reason (FR-016); honour an optional list of set IDs
- [X] T012 [US1] Implement the entry `apps/web/scripts/import-catalog.ts`: read `--set` arguments and the two environment variables (exit 2 when missing or bad), run, print the per-set lines, the total line and the failed list as in [cli.md](contracts/cli.md), exit 1 when anything failed; never print secrets
- [X] T013 [US1] Test the run in `apps/web/tests/catalog/import.test.ts` with a fake source and fake writer: all sets and cards written, Pocket set skipped, summary counts right, missing image/rarity counted and not failed (TC-001, TC-006, TC-007, TC-008, TC-014)

**Checkpoint**: an empty catalog can be filled.

## Phase 4: User Story 2 - Each finish is a separate variant (P1)

**Goal**: one variant per finish with the source's identifiers.

**Independent test**: import `sv03.5-001` and `base1-4`; one variant per finish, product ID from either source place (TC-002, TC-009, TC-010).

- [X] T014 [P] [US2] Extend `apps/web/src/lib/catalog/map.ts` with variant mapping per research decisions 2 and 3: finishes from the `variants` flags (normal → Normal, reverse → Reverse Holofoil, holo → Holofoil, firstEdition → 1st Edition, wPromo → W Promo), no flag gives one Normal variant (FR-015), product ID from the matching `pricing.tcgplayer` key else the first `thirdParty.tcgplayer` in `variants_detailed` else null, `tcgdex_card_id` on each. Cite data-model.md `variant.finish`, `variant.tcgplayer_product_id`, `variant.language`
- [X] T015 [P] [US2] Test variant mapping in `apps/web/tests/catalog/map.test.ts` using the fixtures: three finishes give three variants, ID only in pricing, ID only in variant details, no ID anywhere, no flags gives Normal, repeated `holo` details collapse to one Holofoil
- [X] T016 [US2] Pass the variants through `apps/web/src/lib/catalog/writer.ts` and `apps/web/src/lib/catalog/import.ts` and count variants in the summary

**Checkpoint**: every card carries its variants.

## Phase 5: User Story 3 - Re-run safely and pick up new sets (P1)

**Goal**: idempotent, resumable, picks up new sets, updates changed values.

**Independent test**: run twice on the local database and compare; add a set to a fake source and re-run (TC-003, TC-004, TC-005, TC-011, TC-012, TC-013).

- [X] T017 [US3] Add run tests in `apps/web/tests/catalog/import.test.ts` with a stateful fake writer: second run reports only `unchanged`; a new set adds only that set; a changed rarity reports one `updated`; a run aborted halfway then repeated equals a full run (no duplicates)
- [X] T018 [US3] Add failure tests in `apps/web/tests/catalog/import.test.ts`: the source failing for one card lists it and the rest continue (exit status failure); the source failing for the set list ends the run with failure and writes nothing
- [X] T019 [US3] Run `npx supabase db reset`, `npx supabase test db`, then `npm run import:catalog -- --set base1 --set sv03.5` twice against the local database (quickstart steps 1-6); the second run must report nothing added or updated. Record the result in the PR. If Docker is unavailable, leave this task unticked and rely on the `database` CI job (manual)
  - Status: `db reset` and `test db` passed (239 tests). The two-run import could not be done: the local API image `postgrest:v17.1` cannot be pulled here. Instead, a live dry run of the real client and mapping (base1, sv03.5, A1: 309 cards, 566 variants, Pocket set skipped, 0 failures) and the in-memory re-run tests cover it. Repeat quickstart steps 4-6 on a machine with the full local stack.

## Phase 6: Polish

- [X] T020 [P] Document the command, its variables and its options in `apps/web/CLAUDE.md` (Current code section) and update the "Repository state" line in `CLAUDE.md`; no new variable names are needed in `apps/web/.env.example`
- [X] T021 [P] Update `README.md` only if it lists what exists; otherwise leave it
- [X] T022 Run `npm run lint`, `npm run typecheck` and `npm test` from the repository root and fix findings
- [X] T023 Manual, owner only: apply the migration to the hosted database and run the full load (quickstart step 7). Done 2026-12-13: 206 sets and 21,439 cards added, 0 failed

## Dependencies and order

- Setup (T001-T003) → Foundational (T004-T007) → US1 (T008-T013) → US2 (T014-T016) → US3 (T017-T019) → Polish.
- US2 extends files from US1; US3 tests the run built in US1 and US2, so the stories run in order here although each has its own test.
- Parallel: T002 and T003; T005, T006, T007 after T004 (T006/T007 do not need T004); T008 and T009; T014 and T015; T020 and T021.

## Strategy

MVP is US1 plus US2 (a card is useless without its variants). US3 proves repeatability. T019 and T023 need Docker and the owner's hosted database.

## Phase 7: Convergence

- [X] T024 Move the `--set` argument parsing and the exit-status rule (0 done, 1 any failure, 2 bad arguments or missing variables) out of `apps/web/scripts/import-catalog.ts` into `apps/web/src/lib/catalog/cli.ts`, and test them in `apps/web/tests/catalog/cli.test.ts` (including two cards that share a number staying separate in `runImport`), per FR-011 and Edge Cases (partial)

## Review fixes (round 1)

- [X] T025 Fix `productIdFromDetails` in `apps/web/src/lib/catalog/map.ts`: drop the `?? withId[0]` fallback; use a detail's ID only when it matches the finish, or when every detail that has an ID agrees on one ID; otherwise leave the ID empty. Add tests in `apps/web/tests/catalog/map.test.ts` (Normal and Reverse with only the reverse detail having an ID gives an empty Normal ID; details that all agree still give that ID)
- [X] T026 Fix `supabase/migrations/20261212170349_import_catalog.sql` (not applied to the hosted database yet): keep the stored `variant.tcgplayer_product_id` when the incoming one is null, and count a change only when the kept value differs. Add pgTAP cases in `supabase/tests/database/import_catalog.test.sql`: a run with a null ID leaves the stored ID and reports `unchanged`
- [X] T027 Change `apps/web/package.json` script `import:catalog` to `--env-file-if-exists=.env.local`
