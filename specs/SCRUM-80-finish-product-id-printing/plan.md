# Implementation Plan: Product ID of the plain printing only

**Branch**: `tickets/SCRUM-80` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

The catalog mapper takes product IDs from detailed entries of the plain printing only, also reads the `unlimited` price keys, and reports the IDs that belong to other printings. The import database function clears a stored ID that is in that list.

## Technical Context

**Language/Version**: TypeScript on Node.js 24, SQL (Postgres, plpgsql)
**Primary Dependencies**: none new
**Storage**: Supabase Postgres; one new migration that replaces `import_catalog_card`
**Testing**: Vitest (`apps/web/tests/catalog`), pgTAP (`supabase/tests/database`)
**Target Platform**: the import script (owner's machine)
**Project Type**: script inside the web app workspace
**Constraints**: a wrong price is worse than none; no extra requests to the source
**Scale/Scope**: two source files, one migration

## Constitution Check

- III (variant-centric): pass, IDs stay on the variant; no schema change.
- IV (traceable, pluggable prices): pass, provider details stay in the catalog mapper.
- VI (secrets, isolation): pass, the function stays callable by `service_role` only.
- VII (free tiers): pass.

Re-checked after design: pass.

## Project Structure

```text
apps/web/src/lib/catalog/{map.ts,tcgdex.ts,writer.ts}
apps/web/tests/catalog/{map.test.ts,writer.test.ts}
supabase/migrations/<timestamp>_clear_other_printing_ids.sql
supabase/tests/database/import_catalog.test.sql
```

**Structure Decision**: change the existing catalog module; no new module.
