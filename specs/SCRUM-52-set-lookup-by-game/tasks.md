# Tasks: Look up a set by game as well as code

**Input**: Design documents from `/specs/SCRUM-52-set-lookup-by-game/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/set-address.md

Tests are included: the spec requires them (FR-007, FR-008). Paths are from the repository root. Field rules come from `data-model.md` (`game.slug`, `card_set.code` unique within `game_id`); they are not restated here.

## Phase 1: Foundational (blocks both stories)

- [x] T001 Create `supabase/migrations/<timestamp>_browse_sets_by_game.sql` with `npx supabase migration new browse_sets_by_game`: drop `list_sets(integer, integer)` and `list_set_cards(text, integer, integer)`; create `list_sets(page_size, page_offset)` returning `game_slug` first (from `game.slug`, `data-model.md` `game.slug`) plus the old columns, and `list_set_cards(game_slug text, set_code text, page_size, page_offset)` joining `game` and filtering on `game.slug` and `card_set.code` (`data-model.md` `card_set.code`); keep `stable security invoker`, `set search_path = ''`, `revoke all ... from public` and grants to `anon, authenticated, service_role`. Do not edit `20261214063730_browse_sets.sql`
- [x] T002 [P] Create `apps/web/src/lib/browse/set-href.ts` exporting `setHref(gameSlug, code)` that returns `/sets/<encoded game>/<encoded code>`, and `apps/web/tests/browse/set-href.test.ts` (plain, space, `&` and `/` in the code are encoded)

## Phase 2: User Story 1 - Same set code in two games opens the right set (Priority: P1)

**Goal**: Every lookup and link names the game, so two sets with one code never mix.

**Independent Test**: `npx supabase test db`; `npm test`; open `/sets/<game>/<code>` for two games sharing a code.

- [x] T003 [US1] Update `supabase/tests/database/browse_sets.test.sql` to the new signatures (`list_set_cards('browsegame', 'bs-d', ...)`, `game_slug` column), and add a second game `browsegame2` with a set `bs-d` and its own cards: each game's call returns only its own cards, an unknown game and a known game with the other game's only-code return no rows; raise `plan(...)` to match; no assertion removed
- [x] T004 [US1] In `apps/web/src/lib/browse/queries.ts`: add `gameSlug` to `SetSummary` and `SetRow`; `getSet(game, code)` selects `game!inner(slug)` and filters `game.slug` and `code`, returns `gameSlug`; `listSetCards(game, code, page)` passes `game_slug` and `set_code`
- [x] T005 [US1] Move `apps/web/src/app/sets/[code]/page.tsx` to `apps/web/src/app/sets/[game]/[code]/page.tsx` (use `git mv`); read both params, call `getSet(game, code)` and `listSetCards(set.gameSlug, set.code, page)`, make `generateMetadata` and `basePath` use the game (`setHref`); behaviour otherwise unchanged
- [x] T006 [P] [US1] In `apps/web/src/components/browse/SetList.tsx` link each set with `setHref(set.gameSlug, set.code)` (key on game and code)
- [x] T007 [P] [US1] In `apps/web/src/lib/browse/card.ts` select `card_set(code, name, game(slug))`, add `gameSlug` to the set type and `mapCard`; in `apps/web/src/components/browse/CardDetail.tsx` link the set with `setHref`
- [x] T008 [P] [US1] Update the Vitest tests `apps/web/tests/browse/set-metadata.test.ts` (mock `getSet(game, code)`) and `apps/web/tests/browse/card.test.ts` (rows carry the game); add a case that a set's link carries its game
- [x] T009 [US1] Check `src/lib/search` and `src/app/api/search` for any set link; if one exists, carry the game (the spec expects none)

## Phase 3: User Story 2 - Old and wrong addresses keep working (Priority: P2)

**Goal**: `/sets/<code>` redirects; unknown or wrongly spelled games show not-found.

**Independent Test**: `curl -I /sets/sv1` gives 307 to `/sets/pokemon/sv1`; `/sets/nogame/sv1` is not-found.

- [x] T010 [US2] In `apps/web/next.config.ts` add `redirects()` with `{ source: "/sets/:code", destination: "/sets/pokemon/:code", permanent: false }` (query string is kept by Next.js)
- [x] T011 [P] [US2] Add a Vitest test `apps/web/tests/browse/sets-redirect.test.ts` that loads the config and checks the redirect entry (source, destination, `permanent: false`)

## Phase 4: Browser tests and docs

- [x] T012 Update `e2e/web/helpers/browse-seed.ts` (a game slug per seeded group, a way to seed a second game, cleanup of both) and `e2e/web/pages/sets.page.ts` (`open(game, code)`); update every spec that hard-codes `/sets/<code>` (`e2e/web/regression/sets`, `e2e/web/regression/card-detail`, `e2e/web/regression/guest-access`, `e2e/web/tickets/SCRUM-23`, `e2e/web/tickets/SCRUM-51`) to the new address without removing, skipping or loosening any test. New Playwright specs for SCRUM-52 are added later in the pipeline
- [x] T013 [P] Update `apps/web/CLAUDE.md` (Sets browsing: new address, functions, redirect) and `e2e/web/CLAUDE.md` (seed helper)

## Phase 5: Polish

- [x] T014 Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`; run `npx supabase db reset` and `npx supabase test db` if Docker is available; fix what they report

## Dependencies

- T001 blocks T003, T004. T004 blocks T005, T006, T007. T002 blocks T005, T006, T007. T005 blocks T012.
- US2 (T010, T011) is independent of US1 code but T012 updates specs for both.

## Parallel

- T002 with T001; T006, T007, T008 after T004; T010 and T011 any time.

## Strategy

US1 first (the database and links); US2 is a small config change. Manual step for the owner later: apply the migration to the hosted database.
