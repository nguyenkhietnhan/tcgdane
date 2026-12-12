# Implementation Plan: Playwright end-to-end project e2e/web with a CI job

**Branch**: `tickets/SCRUM-48` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-48-playwright-e2e-web-ci/spec.md`

## Summary

Add `e2e/web`, an npm workspace holding a Playwright project (Chromium only) with one sign-up page object and one spec for sign-up form validation (`SCRUM-18 TC-008`, `TC-009`). The root script `npm run e2e` runs it; the config starts the web app itself. A new CI job `e2e-web` installs Chromium, starts the local database, runs the tests and uploads the report on failure. Docs, `.gitignore` and `.env.example` are updated. The approach follows `planning/repo-restructure-plan.md` section 4.

## Technical Context

**Language/Version**: TypeScript 5 on Node.js 24

**Primary Dependencies**: `@playwright/test` (latest 1.x, pinned with a caret); no other new dependency

**Storage**: N/A (the sample spec touches no database; the CI job still starts the local one)

**Testing**: Playwright (browser tests) alongside the existing Vitest unit tests in `apps/web/tests`

**Target Platform**: Developer machines (Windows, macOS, Linux) and GitHub Actions `ubuntu-latest`

**Project Type**: npm workspace under `e2e/`, testing the web app in `apps/web`

**Performance Goals**: N/A. The job should finish in a few minutes.

**Constraints**: Free tiers only (GitHub Actions minutes); no secrets in files; the spec passes with no Supabase variables; job names `checks` and `database` unchanged

**Scale/Scope**: 1 page object, 1 spec file with 2 tests, 1 CI job, 5 docs and config files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Result |
|---|---|
| I. Decisions table authoritative | Pass. No decision touched. |
| II. MVP scope discipline | Pass. Test tooling only; no scanner, social, billing or native features. |
| III. Game-agnostic data model | Pass. No schema change. |
| IV. Price data | Pass. Not involved. |
| V. Money and currency | Pass. No money calculation. |
| VI. User data isolation | Pass. No user data used; the spec makes no account. Secrets stay out of files (names only in `.env.example`). |
| VII. Free tiers, solo-operable | Pass. Playwright is free and open source; Actions on a public repository is free. One extra job, no new service. |
| Stack constraints | Pass. Stays inside Next.js and npm workspaces; no task runner (restructure plan decision 3). |
| Workflow gates | Pass. Not a PRD backlog story; no CSV change (restructure plan section 5). README and CLAUDE.md are updated. |

Re-check after design: unchanged, no violations. Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-48-playwright-e2e-web-ci/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

No `contracts/`: the feature exposes no interface to users or other systems.

### Source Code (repository root)

```text
e2e/web/
├── package.json              # @tcgdane/e2e-web, scripts: e2e
├── playwright.config.ts
├── tsconfig.json
├── CLAUDE.md
├── specs/sign-up-validation.spec.ts
├── pages/sign-up.page.ts
├── fixtures/.gitkeep
└── helpers/.gitkeep
package.json                  # + "e2e" script
.gitignore                    # + playwright-report/, test-results/, e2e/**/.auth/
.github/workflows/ci.yml      # + e2e-web job
apps/web/.env.example         # + E2E_BASE_URL and local Supabase names
CLAUDE.md, README.md          # + commands
```

**Structure Decision**: Follow the target layout in `planning/repo-restructure-plan.md` section 2. `e2e/*` is already in the root workspaces.

## Complexity Tracking

No violations to justify.
