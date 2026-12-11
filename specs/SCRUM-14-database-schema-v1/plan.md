# Implementation Plan: Database Schema v1

**Branch**: `tickets/SCRUM-14` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/SCRUM-14-database-schema-v1/spec.md`

## Summary

Create the first database: catalog (game → set → product → variant), prices saved on change, and collector data (profile, portfolio, holding, watch), all protected by row-level security. Delivered as two SQL migrations with database tests that run in CI, then applied to one hosted Supabase project. No screens and no app code.

## Technical Context

**Language/Version**: SQL (Supabase Postgres); Node.js 24 to run the CLI

**Primary Dependencies**: `supabase` CLI as a dev dependency. No client library yet.

**Storage**: Supabase Postgres, free plan (500 MB, pauses after a week idle, no automatic backups)

**Testing**: pgTAP through `supabase test db`, in a new CI job

**Target Platform**: Hosted Supabase; local database in Docker for CI

**Project Type**: Web application (Next.js); this feature adds only the database

**Performance Goals**: None set. Columns used by access rules and joins are indexed.

**Constraints**: Free tiers only; no Docker on the owner's machine; secrets never committed

**Scale/Scope**: 10 tables; about 46,000 price rows checked per day (D18)

## Constitution Check

| Principle | Before research | After design | How |
|---|---|---|---|
| I. Decisions table is authoritative | Pass | Pass | Follows D18 and D19 |
| II. MVP scope | Pass | Pass | No billing, social or scanner tables |
| III. Game-agnostic, variant-centric | Pass | Pass | No Pokémon-only column; prices, holdings, watches use `variant_id`; `profile.plan` exists |
| IV. Traceable price data | Pass | Pass | `source` is required and part of the key. Prices are checked daily and saved on change, so any day's price can be read back |
| V. Money and currency | Pass | Pass | Exact decimals; cost and override in USD, VND and entered currency. No conversion here, so no money calculation to unit test |
| VI. Isolation and control | Pass | Pass | Row-level security on every table, tested; cascade delete from the account |
| VII. Free tiers, simplicity | Pass | Pass | One free project, one new dev dependency |

No violations.

**Known limit (IV)**: `price_check` keeps only the latest check date. A past day on which the job failed will look like an unchanged price.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-14-database-schema-v1/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/data-access.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
supabase/                       # new
├── config.toml
├── migrations/
│   ├── <timestamp>_catalog_and_prices.sql    # 6 tables, access rules, Pokémon row
│   ├── <timestamp>_collector_data.sql        # 4 tables, access rules, condition trigger
│   └── <timestamp>_reject_nan_and_narrow_condition_check.sql  # added after review
└── tests/database/
    ├── catalog.test.sql
    ├── access_coverage.test.sql
    ├── isolation.test.sql
    ├── holdings.test.sql
    └── deletion.test.sql

.github/workflows/ci.yml        # add a database job
package.json                    # add supabase dev dependency
.env.example                    # add variable names
.gitignore                      # ignore supabase local state, if init does not
CLAUDE.md, README.md            # database commands and setup
```

**Structure Decision**: Everything database-related lives in `supabase/`, the CLI's default layout. `src/` does not change.

## Implementation order

1. Add the CLI, run `supabase init`, add the CI database job with one trivial test, so the test loop works first.
2. Catalog and price migration with its tests.
3. Collector data migration with its tests.
4. Access coverage test, then confirm that a removed policy makes CI fail.
5. Create the hosted project, apply the migrations, update docs and story status.

Steps 1-4 need no Supabase account. Step 5 needs the owner to create the project and sign in.

## Risks

- Without Docker, every test run goes through CI, which is slow. 3 points was already tight.
- Table definitions are checked only when CI runs them; nothing in this plan has been executed yet.

## Complexity Tracking

Not needed: no violations.
