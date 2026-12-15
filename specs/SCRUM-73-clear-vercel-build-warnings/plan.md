# Implementation Plan: Clear the Vercel build warnings on dev

**Branch**: `tickets/SCRUM-73` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-73-clear-vercel-build-warnings/spec.md`

## Summary

Declare `"type": "module"` in `apps/web/package.json` so Node stops printing `MODULE_TYPELESS_PACKAGE_JSON`, fix any CommonJS-only usage (`__dirname`) that breaks, and remove the `--disable-warning` flag from the web scripts and the release workflow. The Vercel Node.js Version change and the `cache-dir` note are manual / Jira-only.

## Technical Context

**Language/Version**: TypeScript, Node.js 24.x

**Primary Dependencies**: Next.js 16, Vitest 5, ESLint 10 (no new ones)

**Storage**: N/A

**Testing**: existing Vitest, lint, typecheck, `npm run build`; command-line checks of the scripts

**Target Platform**: Vercel build, GitHub Actions

**Project Type**: web application (npm workspace, `apps/web`)

**Performance Goals**: N/A

**Constraints**: no behaviour change; no secrets; no hosted settings changed from code

**Scale/Scope**: 1 package.json, 1 workflow, possibly 3 files using `__dirname`

## Constitution Check

No data model, price, user data or scope changes (principles I-VI not touched). VII (free tiers, solo-operable simplicity): improves it, no new service. Quality gates: lint, typecheck, tests, build must stay green. **Pass**, before and after design.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-73-clear-vercel-build-warnings/
├── plan.md
├── research.md
├── quickstart.md
└── tasks.md
```

data-model.md and contracts/ are skipped: no data and no external interface.

### Source Code (repository root)

```text
apps/web/package.json          # add "type": "module"; drop the flag from build, import:catalog, time:search
apps/web/vitest.config.ts      # __dirname -> import.meta.dirname, only if needed
apps/web/tests/backlog-sync.test.ts, tests/catalog/map.test.ts   # same, only if needed
.github/workflows/release.yml  # drop the flag on the next-version.ts line
```

**Structure Decision**: edits to existing files only.

## Complexity Tracking

No violations.
