# Implementation Plan: Fix the prerender error on the portfolio page

**Branch**: `tickets/SCRUM-85` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

`/portfolio` reads the signed-in user during a prerender pass. Add `await connection()` before the session read, as the top bar does (SCRUM-49).

## Technical Context

- TypeScript, Next.js 16.5 with `cacheComponents` and `partialPrefetching`, `@supabase/ssr`.
- Tests: Vitest (`apps/web/tests`), Playwright (`e2e/web`). No data model or contract change.

## Constitution Check

Passes: no decision, scope, schema, money, access-rule or cost change (principles I-VII). The page still checks the user itself (VI).

## Project Structure

```text
apps/web/src/app/portfolio/page.tsx    add connection() before the try
apps/web/src/app/reset-password/page.tsx   same, only if it reproduces
apps/web/tests/portfolio/page.test.ts  new: no session read before connection()
apps/web/CLAUDE.md                     the rule for private pages
```

`data-model.md` and `contracts/` are not needed.
