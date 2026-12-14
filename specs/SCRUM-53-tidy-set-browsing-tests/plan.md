# Implementation Plan: Tidy the SCRUM-23 set browsing Playwright tests

**Branch**: `tickets/SCRUM-53` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-53-tidy-set-browsing-tests/spec.md`

## Summary

Test-code and CI tidy-up, no app change. Six edits: drop six unused imports; add a previous-page check to TC-004; compare the opened address with the link `href` in TC-014; make `seedSets` clean up after a failed request and rethrow the original error; close TC-010's contexts in `finally`; add a CI step that repeats the seeded specs three times with no retries.

## Technical Context

**Language/Version**: TypeScript (Node.js 24)

**Primary Dependencies**: `@playwright/test` ^1.66, Supabase REST API (service role key, tests only)

**Storage**: Local Supabase Postgres, seeded and removed by the tests

**Testing**: Playwright (`e2e/web`), lint and type check (`npm run lint`, `npm run typecheck`)

**Target Platform**: GitHub Actions `e2e-web` job (Ubuntu) and a local run

**Project Type**: Test suite and CI workflow

**Performance Goals**: N/A

**Constraints**: No test skipped, loosened or removed; no secrets in files; `retries: 1` in CI stays for the normal run, the repeat step uses `--retries=0`

**Scale/Scope**: 9 spec files, 1 helper, 1 workflow file

## Constitution Check

Checked against `.specify/memory/constitution.md`: no product behaviour, data model, price, money or user-data change; test data uses unique tags and is removed; free tiers only; no secrets. No violations.

Post-design re-check: same result.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-53-tidy-set-browsing-tests/
├── plan.md
├── research.md
├── quickstart.md
└── tasks.md
```

`data-model.md` and `contracts/` are not needed: no new data or interface.

### Source Code (repository root)

```text
.github/workflows/ci.yml                 # extra repeat step in e2e-web
e2e/web/helpers/browse-seed.ts           # seedSets cleanup on failure
e2e/web/regression/sets/sets-list.spec.ts            # TC-004 previous link
e2e/web/tickets/SCRUM-23/TC-006, 007, 009, 014, 016, 019   # unused import
e2e/web/tickets/SCRUM-23/TC-014_card-link.spec.ts    # href comparison
e2e/web/tickets/SCRUM-23/TC-010_page-in-address.spec.ts    # finally for contexts
```

**Structure Decision**: edit existing files only; `SetsPage.previousLink` already exists.

## Complexity Tracking

No violations.
