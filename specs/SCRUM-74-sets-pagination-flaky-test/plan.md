# Implementation Plan: Stable Sets pagination browser test

**Branch**: `tickets/SCRUM-74` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

Move SCRUM-23 TC-004 into `regression/sets/sets-pagination.alone.spec.ts`, drop the `toPass` retry, and run `*.alone.spec.ts` files in a Playwright `teardown` project with one worker ([research.md](research.md)).

## Technical Context

**Language/Version**: TypeScript on Node.js 24

**Primary Dependencies**: `@playwright/test` 1.66 (no new dependency)

**Storage**: N/A

**Testing**: Playwright (`e2e/web`), local Supabase

**Project Type**: test suite configuration

**Constraints**: no app, database or dependency change; one report per run

## Constitution Check

Pass, before and after design. Test-only change: no scope, data model, price, money, user data or cost impact (principles I-VII). The quality gates stay: the check gets stricter and no test is removed or skipped.

## Project Structure

```text
e2e/web/
├── playwright.config.ts                          # run-last gate + alone teardown project
├── CLAUDE.md                                     # how to make a test run on its own
└── regression/sets/
    ├── sets-list.spec.ts                         # TC-004 removed
    └── sets-pagination.alone.spec.ts             # TC-004, one read of each page
.github/workflows/ci.yml                          # comment of the repeat step only
```

No `data-model.md` or `contracts/`: no data and no external interface.
