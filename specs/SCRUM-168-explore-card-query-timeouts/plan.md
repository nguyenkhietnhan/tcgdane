# Implementation Plan: Explore and card page within the time limit

**Branch**: `tickets/SCRUM-168` | **Date**: 2027-01-01 | **Spec**: [spec.md](spec.md)

## Summary

Two database changes and one query change. Names are stored in their searchable form, so a search no longer calls `public.search_text` for every card. The primary key of `price_point` also carries the price, so one printing's history is read from the index.

## Technical Context

**Language/Version**: TypeScript (Node 24), Next.js 16, SQL
**Storage**: PostgreSQL 16; new migration files only
**Testing**: pgTAP (`db/tests`), Vitest (`apps/web/tests/explore.test.ts`)
**Constraints**: visitor `statement_timeout` 3 s; host website on a small CPU share; migrations run by hand by the owner, each file in one transaction

## Constitution Check

No new table, service, extension or dependency; row-level security and grants unchanged; money values untouched; tests cover the change. Pass (before and after design).

## Project Structure

```text
db/migrations/20270101000000_search_name.sql             search_name on product and card_set, search_cards
db/migrations/20270101000100_price_point_covering_key.sql  primary key with include (market_price_usd)
db/tests/query_speed.test.sql                            the columns follow writes; the key covers the price
apps/web/src/lib/explore/query.ts                        compare p.search_name
apps/web/tests/explore.test.ts                           no per-row search_text on names
```

Design: [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md). No new external interface, so no `contracts/`.
