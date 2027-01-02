# Implementation Plan: Takedown removal

**Branch**: `tickets/SCRUM-163` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

## Summary

Record a lasting "removed" mark on the card or set, make the image copy respect it, add `delete` to the storage adapter, and add one job command.

## Technical Context

TypeScript on Node 24; PostgreSQL 16; local folder or R2 through `apps/web/src/lib/storage/` (`aws4fetch`); Vitest and pgTAP. No new dependency, no page change.

## Constitution Check

Pass: one migration with no new table; the command runs as `service_role` through `JOB_DATABASE_URL`; every address and secret stays an environment variable; visitors get no write; free tiers only. Re-checked after design: no change.

## Design

- Migration `20261230000000_image_removal.sql`: see [data-model.md](data-model.md).
- `lib/storage/copy.ts`: leaves out marked rows and any source whose key is blocked; `saveKey` never writes a marked row.
- `lib/storage/storage.ts`: `Storage.delete(key)`; a missing file is success.
- `lib/storage/takedown.ts`: remove and restore over a small store interface, so it is testable without a database.
- `scripts/image-takedown.ts`: see [contracts/cli.md](contracts/cli.md).
- `planning/takedown-steps.md`.
