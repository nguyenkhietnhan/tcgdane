# Implementation Plan: Restructure the repository into apps/web and npm workspaces

**Branch**: `tickets/SCRUM-47` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-47-restructure-apps-web-workspaces/spec.md`. Detailed steps: `planning/repo-restructure-plan.md` section 3.

## Summary

Move the Next.js app, Vitest tests and app config into `apps/web/` with `git mv`. Make the root an npm workspace whose scripts forward to `@tcgdane/web`, so every command keeps its name. Fix the path-dependent test, the ESLint hook and CI, and rewrite the docs. No app code changes.

## Technical Context

**Language/Version**: TypeScript, Node.js 24 (`engines >=24`)

**Primary Dependencies**: Next.js 16.5.1, React 19, Vitest 5, ESLint 10, Supabase CLI (moves to the root devDependencies)

**Storage**: N/A (`supabase/` stays at the root, untouched)

**Testing**: Vitest (in `apps/web/tests`), pgTAP (unchanged), manual deliberate-lint-error check for the hook

**Target Platform**: Vercel (Root Directory `apps/web`, set by the owner), GitHub Actions

**Project Type**: web app inside an npm-workspaces monorepo

**Performance Goals**: N/A

**Constraints**: One PR; job names `checks` and `database` unchanged; no dependency version changes; app behaviour unchanged

**Scale/Scope**: about 100 moved files, 5 config files edited, about 8 docs updated

## Constitution Check

| Principle | Result |
|---|---|
| I. Decisions authoritative | Pass: no product decision touched |
| II. MVP scope | Pass: no new feature |
| III-V. Data, prices, money | Pass: untouched |
| VI. Isolation and secrets | Pass: no secrets added; `.env.example` only moves |
| VII. Free tiers, simplicity | Pass: plain npm workspaces, no task runner, no paid service |
| Stack constraint | Pass: same stack |
| Workflow: `README.md` and `CLAUDE.md` consistent with the constitution | Pass: updated in this PR; constitution paths checked |

Post-design re-check: Pass. No deviations.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-47-restructure-apps-web-workspaces/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md, tasks.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
package.json            # workspace root, forwarding scripts, supabase devDependency
apps/web/               # src/, tests/, next.config.ts, vitest.config.ts, tsconfig.json,
                        # eslint.config.mjs, vercel.json, .env.example, package.json,
                        # CLAUDE.md, AGENTS.md (Next.js guide block)
AGENTS.md               # short, points to apps/web/AGENTS.md
scripts/eslint-hook.mjs # runs ESLint from the nearest app folder
.github/workflows/ci.yml
```

**Structure Decision**: as in `planning/repo-restructure-plan.md` section 2; `e2e/*` is already allowed by the workspace patterns for SCRUM-48.

## Complexity Tracking

No violations.
