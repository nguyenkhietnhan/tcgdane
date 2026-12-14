# Implementation Plan: Look up a set by game as well as code

**Branch**: `tickets/SCRUM-52` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-52-set-lookup-by-game/spec.md`

## Summary

A set code is unique only within a game, so every lookup of a set must name the game. The set address becomes `/sets/<game>/<code>` (game = `game.slug`). A new migration drops and recreates `list_sets` (adds the game slug to each row) and `list_set_cards` (takes the game slug and the set code). `getSet`, `listSetCards`, the card query and every link to a set carry the game. The old `/sets/<code>` address is a temporary redirect to `/sets/pokemon/<code>`, configured in `next.config.ts`. pgTAP tests gain a two-games-same-code case; the existing Vitest, pgTAP and Playwright tests are updated to the new address with no coverage lost.

## Technical Context

**Language/Version**: TypeScript, Node.js 24, Next.js 16 (App Router, `cacheComponents` on); SQL (PostgreSQL via Supabase)

**Primary Dependencies**: existing Supabase client (`@/lib/supabase/server`), no new packages

**Storage**: PostgreSQL; no table change, two functions replaced by a new migration

**Testing**: pgTAP (`supabase/tests/database/browse_sets.test.sql`), Vitest (`apps/web/tests/browse/`), Playwright (`e2e/web`)

**Target Platform**: Web (Vercel)

**Project Type**: web-application (npm workspace, `apps/web`) with `supabase/`

**Performance Goals**: unchanged; the extra join to `game` (a handful of rows) is negligible

**Constraints**: Applied migration `20261214063730_browse_sets.sql` must not be edited; new functions keep `security invoker`, `search_path = ''`, grants to `anon, authenticated, service_role`; the migration is not applied to the hosted database by this work

**Scale/Scope**: about 8 source files, 1 migration, 4 to 6 test files

## Constitution Check

*GATE: passes before and after design.*

- I Decisions table: no decision touched.
- II MVP scope: no new feature; hardens an MVP page. Passes.
- III Game-agnostic data model: this ticket is what makes browsing follow game → set → product. Passes.
- IV to VI (prices, money, user data): not touched; functions stay public-read, security invoker.
- VII Free tiers and simplicity: no new service or dependency; the redirect is config, not code. Passes.
- Quality gates: lint, type check, tests and the database job run in CI. Passes.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-52-set-lookup-by-game/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── set-address.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
supabase/
├── migrations/<new>_browse_sets_by_game.sql   # drop + recreate list_sets, list_set_cards
└── tests/database/browse_sets.test.sql        # new signatures + two games sharing a code

apps/web/
├── next.config.ts                             # redirect /sets/:code -> /sets/pokemon/:code (temporary)
├── src/app/sets/[code]/page.tsx               # moved to src/app/sets/[game]/[code]/page.tsx
├── src/lib/browse/queries.ts                  # gameSlug in SetSummary; getSet(game, code); listSetCards(game, code, page)
├── src/lib/browse/card.ts                     # select card_set(code, name, game(slug)); set.gameSlug
├── src/lib/browse/set-href.ts                 # new: setHref(game, code) with encoding
├── src/components/browse/SetList.tsx          # link via setHref
├── src/components/browse/CardDetail.tsx       # link via setHref
└── tests/browse/                              # update set-metadata, card tests; add set-href test

e2e/web/
├── helpers/browse-seed.ts                     # a game slug per seeded set group; seed two games
├── pages/sets.page.ts                         # open(game, code)
├── regression/sets, regression/card-detail    # addresses updated
└── tickets/SCRUM-23, SCRUM-51                 # addresses updated
```

**Structure Decision**: existing npm workspace layout; the set page moves one folder deeper. The old one-segment address cannot also be a page, because Next.js does not allow two different dynamic names at one level, so it is a configured redirect.

## Complexity Tracking

No constitution violations.
