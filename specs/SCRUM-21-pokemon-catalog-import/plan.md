# Implementation Plan: Pokémon catalog import

**Branch**: `tickets/SCRUM-21` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-21-pokemon-catalog-import/spec.md`

## Summary

A command-line import, run by the owner, that reads the TCGdex catalog (one request for the set list, one per set, one per card) and writes sets, cards and variants to the existing catalog tables. One database function per card writes the card and all its variants in one transaction and reports `added`, `updated` or `unchanged`, so a re-run changes nothing and a failed card is never half-written. A failing card is recorded and skipped; the run ends with a summary and a failure status. See [research.md](research.md) for the source's shape, which differs from what the ticket analysis assumed.

## Technical Context

**Language/Version**: TypeScript on Node.js 24 (runs `.ts` files directly; no new tool)

**Primary Dependencies**: `@supabase/supabase-js` (already installed); built-in `fetch`. No new dependency.

**Storage**: existing Supabase Postgres tables `card_set`, `product`, `variant` (SCRUM-14), plus one new function (migration)

**Testing**: Vitest for the source client, the mapping and the run logic with recorded fixtures; pgTAP for the database function

**Target Platform**: the owner's machine (or CI), server side only; never the browser

**Project Type**: CLI script inside the existing `apps/web` workspace

**Performance Goals**: a full run finishes in under 90 minutes (about 20,000 cards, one request each, paced)

**Constraints**: free tiers only; no published TCGdex rate limit, so requests are paced (at least 100 ms apart) with a custom User-Agent; one run at a time

**Scale/Scope**: about 220 sets listed (Pocket sets skipped), about 20,000 cards, about 40,000 variants (well under the free database size limit)

## Constitution Check

| Principle | Result |
|---|---|
| I. Decisions authoritative | Pass: TCGdex is the catalog source (D18); English only (D13). |
| II. MVP scope | Pass: no UI, no scanner, no billing. |
| III. Game-agnostic, variant-centric | Pass: writes game → set → product → variant; the game row `pokemon` already exists; prices are not touched. |
| IV. Pluggable price data | Pass: no prices are written. The TCGplayer product ID is stored only as a variant identifier. |
| V. Money | Not applicable. |
| VI. Data isolation | Pass: catalog tables are read-only for visitors; the new function is executable by `service_role` only. The service role key stays in `.env.local`, never committed. |
| VII. Free tiers, simplicity | Pass: no new service or dependency; data size small. |
| Technology constraints | Pass: stays on the planned stack. |

Re-checked after design: no violations. Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-21-pokemon-catalog-import/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── cli.md
│   └── database-function.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
apps/web/
├── scripts/
│   └── import-catalog.ts          # entry: reads env and arguments, runs the import, sets the exit code
├── src/lib/catalog/
│   ├── tcgdex.ts                  # source client: paced requests, User-Agent, retries, response types
│   ├── map.ts                     # TCGdex card/set -> our rows (finish names, product ID, image address)
│   ├── import.ts                  # the run: walk sets and cards, call the writer, collect the summary
│   └── writer.ts                  # calls the database function with the service role client
└── tests/catalog/                 # Vitest + fixtures (recorded TCGdex JSON)
supabase/
├── migrations/<timestamp>_import_catalog_card.sql
└── tests/database/import_catalog_card.test.sql
package.json                       # root script: import:catalog (forwards to apps/web)
```

**Structure Decision**: all code in the existing `apps/web` workspace, split into pure, testable modules under `src/lib/catalog/` and a thin entry in `scripts/`. No new package.

## Complexity Tracking

No violations.
