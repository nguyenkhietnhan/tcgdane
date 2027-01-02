# Implementation Plan: D-02a

**Branch**: `tickets/SCRUM-124` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

## Summary

A small PostgreSQL client in `src/lib/db/` replaces Supabase for the public reads.

## Technical Context

TypeScript, Next.js 16 (`cacheComponents`), `pg`, local PostgreSQL 16; Vitest. No migration unless search is too slow.

## Constitution Check

III, IV, V: unchanged data rules; the stored conversion of holding writes keeps its current rate source. VI: reads run as `anon` under row-level security. Pass. PRD v4 M3-M4 (Proposed) as in SCRUM-123.

## Project Structure

```text
apps/web/src/lib/db/index.ts        pool, readAsVisitor (waits for a request first)
apps/web/src/lib/browse/{queries,card}.ts, search/row-prices.ts, fx/rate.ts
apps/web/src/lib/fx/rate-supabase.ts  holding code, until SCRUM-125
apps/web/scripts/db-seed.ts, time-search.ts
```
