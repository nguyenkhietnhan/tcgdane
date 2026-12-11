# Tasks: Database Schema v1

**Input**: Design documents from `specs/SCRUM-14-database-schema-v1/`: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/data-access.md](./contracts/data-access.md), [quickstart.md](./quickstart.md)

**Tests**: Required (FR-021). In each story, write the tests first and see them fail.

**Running the tests**: With Docker, `npx supabase db reset` then `npx supabase test db`. Without Docker, commit and push to `tickets/SCRUM-14` and read the `database` job on the pull request. Ask the owner before committing or pushing.

**Test files**: pgTAP, each wrapped in `begin; ... rollback;` with `create extension if not exists pgtap with schema extensions;`, a `plan(n)` and `finish()`. Each file creates its own data. To act as a collector, insert a row into `auth.users`, then `set local role authenticated` and set `request.jwt.claims` to `{"sub": "<user id>", "role": "authenticated"}`. To act as a visitor, `set local role anon`.

**Migrations**: Nothing reaches a hosted database before T027, so until then the two migration files are edited in place.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: The user story in spec.md that the task belongs to

## Phase 1: Setup

- [X] T001 Add the Supabase CLI as a dev dependency with `npm install supabase --save-dev`, updating `package.json` and `package-lock.json` (research.md §1)
- [X] T002 Run `npx supabase init` to create `supabase/config.toml`, and make sure `.gitignore` or `supabase/.gitignore` excludes the CLI's local state and any `.env` files under `supabase/`

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: Get the test loop working before writing any table.

- [X] T003 Create `supabase/tests/database/smoke.test.sql` with one assertion that always passes
- [X] T004 Add a `database` job to `.github/workflows/ci.yml` beside `checks`: checkout, Node 24 with npm cache, `npm ci`, `npx supabase db start`, `npx supabase test db`; no secrets
- [X] T005 With the owner's approval, push `tickets/SCRUM-14`, open its pull request as a draft, and confirm that both the `checks` and `database` jobs pass

**Checkpoint**: A database test runs in CI.

---

## Phase 3: User Story 2 - The catalog and prices have a home (Priority: P1)

Comes before User Story 1 because holdings and watches refer to variants.

**Goal**: Games, sets, products, variants and prices can be recorded, read by anyone and written only by server jobs.

**Independent Test**: `catalog.test.sql` passes: one card with two finishes and one sealed product, with prices, loaded twice and read as a visitor.

### Tests

- [X] T006 [US2] Write `supabase/tests/database/catalog.test.sql` covering spec.md User Story 2 scenarios 1-7, the Pokémon row, unchanged row counts after loading twice using the keys in contracts/data-access.md "Re-running imports", price on a past date (data-model.md price_point), and permission errors when `anon` or `authenticated` writes any of the six tables

### Implementation

- [X] T007 [US2] Create `supabase/migrations/<timestamp>_catalog_and_prices.sql` with `npx supabase migration new catalog_and_prices`, and add tables `game`, `card_set` and `product`, applying the column intro in data-model.md and its fields data-model.md: game.id, game.slug, game.name, card_set.id, card_set.game_id, card_set.code, card_set.name, card_set.release_date, card_set.tcgplayer_group_id, product.id, product.set_id, product.key, product.type, product.name, product.number, product.rarity, product.image_url, plus each table's unique rule
- [X] T008 [US2] In the same migration, add table `variant` with its grade rule, unique rule and index: data-model.md: variant.id, variant.product_id, variant.finish, variant.language, variant.grade_company, variant.grade_value, variant.tcgdex_card_id, variant.tcgplayer_product_id
- [X] T009 [US2] In the same migration, add tables `price_point` and `price_check` with their primary keys: data-model.md: price_point.variant_id, price_point.source, price_point.effective_date, price_point.market_price_usd, price_check.variant_id, price_check.source, price_check.last_checked_on
- [X] T010 [US2] In the same migration, for all six tables: revoke all from `anon` and `authenticated`, grant `select` to both, grant all to `service_role`, enable row-level security, and add a read policy for `anon` and `authenticated` (contracts/data-access.md, research.md §3-4)
- [X] T011 [US2] In the same migration, insert the game row `pokemon` / `Pokémon` (data-model.md game)
- [X] T012 [US2] Delete `supabase/tests/database/smoke.test.sql`, run the tests and fix the migration until `catalog.test.sql` passes

**Checkpoint**: The catalog import (C-01) and price job (P-01) have the tables they need.

---

## Phase 4: User Story 1 - Each collector's data is private (Priority: P1)

**Goal**: Profiles, portfolios, holdings and watches exist and only their owner can reach them.

**Independent Test**: `isolation.test.sql` and `deletion.test.sql` pass with two collectors and a visitor.

**Depends on**: User Story 2.

### Tests

Holdings created in these tests use an ungraded card with condition `NM`, so they stay valid after T021.

- [X] T013 [P] [US1] Write `supabase/tests/database/isolation.test.sql` covering every row of "What callers can expect" in contracts/data-access.md (except the catalog and variant-delete rows) and spec.md User Story 1 scenarios 1-5, including both `insert` and `update` of `profile.plan`, and that a collector can do everything the permissions table allows on their own rows
- [X] T014 [P] [US1] Write `supabase/tests/database/deletion.test.sql`: deleting a user from `auth.users` removes all their rows and keeps the other user's; deleting a portfolio removes its holdings; deleting a held or watched variant fails with a foreign key error, also as `service_role` (spec.md FR-018, FR-019)

### Implementation

- [X] T015 [US1] Create `supabase/migrations/<timestamp>_collector_data.sql` with `npx supabase migration new collector_data`, and add tables `profile` and `portfolio`: data-model.md: profile.user_id, profile.plan, profile.currency, portfolio.id, portfolio.user_id, portfolio.name
- [X] T016 [US1] In the same migration, add tables `holding` and `watch` with their keys, indexes and per-column rules (the all-or-none and condition rules come in T020-T021): data-model.md: holding.id, holding.portfolio_id, holding.variant_id, holding.condition, holding.quantity, holding.purchase_date, holding.cost_usd, holding.cost_vnd, holding.cost_currency, holding.override_usd, holding.override_vnd, holding.override_currency, watch.user_id, watch.variant_id
- [X] T017 [US1] In the same migration, for all four tables: revoke all from `anon` and `authenticated`, grant `authenticated` exactly the operations and columns in contracts/data-access.md, grant all to `service_role`, enable row-level security, and add `to authenticated` policies using `(select auth.uid())`; `holding` checks that its portfolio belongs to the caller in both `using` and `with check` (research.md §3-5)
- [X] T018 [US1] Run the tests and fix the migration until `isolation.test.sql` and `deletion.test.sql` pass

**Checkpoint**: Both P1 stories work. This is the smallest version safe to put real data in.

---

## Phase 5: User Story 3 - A collection can be recorded truthfully (Priority: P2)

**Goal**: The database refuses incomplete money amounts and wrong conditions.

**Independent Test**: `holdings.test.sql` passes as one collector.

**Depends on**: User Story 1 (the `holding` and `watch` tables).

### Tests

- [X] T019 [US3] Write `supabase/tests/database/holdings.test.sql` covering spec.md User Story 3 scenarios 1-5 and its holding edge cases: each partial cost or override refused; large dong amounts returned exactly; cost 0 accepted; negative amounts and quantity 0 refused; each of the five conditions accepted and any other refused; condition required for an ungraded card and refused for sealed and graded, on update as well as insert

### Implementation

- [X] T020 [US3] In `supabase/migrations/<timestamp>_collector_data.sql`, add the two all-or-none check constraints for data-model.md: holding.cost_usd, holding.cost_vnd, holding.cost_currency and data-model.md: holding.override_usd, holding.override_vnd, holding.override_currency
- [X] T021 [US3] In the same migration, add a trigger function (with `set search_path = ''`) and a `before insert or update` trigger on `holding` enforcing the product-type and grade rule for data-model.md: holding.condition (research.md §6)
- [X] T022 [US3] Run the tests and fix the migration until all test files pass

**Checkpoint**: Sprint 3 portfolio stories have the data rules they need.

---

## Phase 6: User Story 4 - The database can be rebuilt from the project (Priority: P2)

**Goal**: The migrations build everything from empty, and CI catches a missing access rule.

**Independent Test**: The `database` job starts from an empty database and passes, and fails when a policy is removed.

**Depends on**: User Stories 2 and 1.

- [X] T023 [US4] Write `supabase/tests/database/access_coverage.test.sql` as in quickstart.md §2 "Access coverage", reading the system catalogs so that a table added later is checked too, with the offending table name in the failure output
- [X] T024 [US4] Follow quickstart.md §3: remove one policy, confirm the tests fail and name the table, then restore it (temporary local branch with Docker; a commit and a follow-up undo on the ticket branch without it)

**Checkpoint**: All four stories pass in CI.

---

## Phase 7: Polish and hosted database

- [X] T025 [P] Add the names `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.example`, with comments and no values; mark the last one server-only
- [X] T026 [P] Document the database in `CLAUDE.md` (commands, `supabase/` layout, new `database` CI job, applied migrations are never edited) and update `README.md` setup
- [X] T027 The owner creates a free Supabase project and signs in; then apply the migrations with the commands in quickstart.md §4, checking them against `npx supabase <command> --help` first (research.md §8)
- [X] T028 Check the hosted project against the expected results in quickstart.md §4
- [X] T029 Run `npm run lint`, `npm run typecheck` and `npm test`, and confirm both CI jobs and the Vercel preview pass on the pull request
- [X] T030 Update the F-02 status in both `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`

---

## Dependencies & Execution Order

```text
Setup → Foundational → US2 (catalog) → US1 (privacy) → US3 (holding rules) ─┐
                                              └──────→ US4 (coverage) ──────┴→ Polish
```

- US2 and US1 are both P1; US2 goes first because of the foreign keys.
- US3 and US4 do not depend on each other.
- Only T027 and T028 need a Supabase account.

## Parallel Opportunities

Little, since most tasks edit one of two migration files.

- **US1**: T013 and T014 (two test files).
- **Polish**: T025 and T026.
- **US2, US3, US4**: none within the story.

## Implementation Strategy

1. **Test loop first** (T001-T005).
2. **MVP**: US2 then US1 (T006-T018). Stop and check that CI is green.
3. **Add** US3, then US4.
4. **Finish**: apply to the hosted project and update the docs.

Commit after each phase, with a `SCRUM-14: ...` subject.
