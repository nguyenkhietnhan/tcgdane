# Implementation Plan: Fetch the card once per request

**Branch**: `tickets/SCRUM-54` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

## Summary

Wrap `getCard` in `apps/web/src/lib/browse/card.ts` with React `cache`, so `generateMetadata` and the page component in `apps/web/src/app/cards/[id]/page.tsx` share one catalog query per request. No change to the page, the view or the database.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19, Node.js 24
**Storage**: Supabase (read only, no change)
**Testing**: Vitest (no DOM), lint, type check
**Project Type**: web app (`apps/web`)
**Constraints**: free tiers, so fewer reads; behaviour for not-found and failed reads unchanged
**Scale/Scope**: one function, one test file, one doc line

## Constitution Check

- VII Free tiers and simple operation: supports it (fewer reads). Pass.
- Other principles (data model, prices, money, user data): untouched. Pass.
- Quality gates: lint, type check and tests required (FR-005). Pass.

No violations. Re-checked after design: unchanged.

## Design

- `export const getCard = cache(async (id: number) => { ...same body... })`. The argument is a number, so `cache` keys on it by value.
- A rejected promise is shared as well: `generateMetadata` still catches it, and the page still throws to `error.tsx`.
- Next.js docs (`node_modules/next/dist/docs/app/getting-started/fetching-data.md`, `generate-metadata.md`) confirm React `cache` is scoped to one request and shared between `generateMetadata` and the page.
- Test: Vitest does not run in a request, where `cache` passes through. The test mocks `react`'s `cache` with a memoizing wrapper and mocks `@/lib/supabase/server`; it asserts one query for two calls with the same id, one more for a different id, and that a rejected read rejects on both calls.
- Docs: update the C-04 line in `apps/web/CLAUDE.md`.

## Project Structure

```text
apps/web/src/lib/browse/card.ts      # wrap getCard
apps/web/tests/browse/card-cache.test.ts    # new test
apps/web/CLAUDE.md                   # C-04 line
specs/SCRUM-54-fetch-card-once-per-request/
```
