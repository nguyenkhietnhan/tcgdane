# Implementation Plan: Price adapter and daily ingestion

**Branch**: `tickets/SCRUM-25` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

A script, run daily by GitHub Actions, reads TCGCSV through a `PriceSource` adapter, matches rows to variants by TCGplayer product ID and finish, and writes them through one database function that adds a price point only on change. Details: [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/).

## Technical Context

**Language/Version**: TypeScript on Node.js 24 (files run directly by Node, relative imports with `.ts`)

**Primary Dependencies**: `@supabase/supabase-js` (already used). No new dependency.

**Storage**: Supabase Postgres; existing tables `price_point` and `price_check`; one new function

**Testing**: Vitest (fake source, fake fetch, fake store), pgTAP for the function

**Target Platform**: GitHub Actions scheduled workflow

**Project Type**: scheduled server job inside `apps/web`

**Performance Goals**: full run under 30 minutes (about 224 requests at 100 ms, about 40 write batches)

**Constraints**: free tiers; server only; custom User-Agent; no secrets in logs

**Scale/Scope**: about 222 groups, 46,000 price rows, up to about 40,000 variants

## Constitution Check

| Principle | Check |
|---|---|
| I Decisions | TCGCSV per D18: pass. TCGdex price fallback left out, as the sprint plan asks for one implementation |
| II MVP scope | Pass, no UI |
| III Variant-centric | Prices attach to the variant: pass |
| IV Traceable prices | Adapter, `source` on every point, nothing outside the adapter names TCGCSV except the script that picks it: pass |
| V Money | USD `numeric(12,2)`; rules covered by unit and pgTAP tests: pass |
| VI Isolation | No user data. Function is `service_role` only; secrets from the environment: pass |
| VII Free tiers | GitHub Actions is free for a public repository; rows only on change: pass |

Re-checked after design: unchanged.

## Project Structure

```text
apps/web/
├── src/lib/http/paced-fetch.ts     # pacing and retries, moved out of catalog/tcgdex.ts
├── src/lib/prices/
│   ├── source.ts                   # PriceSource interface
│   ├── tcgcsv.ts                   # the one implementation
│   ├── match.ts                    # finish matching (pure)
│   ├── ingest.ts                   # the run: read, match, write, summary
│   ├── store.ts                    # Supabase reads and writes
│   └── cli.ts                      # exit codes, missing settings, log lines
├── scripts/ingest-prices.ts
└── tests/prices/
supabase/migrations/<new>_ingest_prices.sql
supabase/tests/database/ingest_prices.test.sql
.github/workflows/prices.yml
```
