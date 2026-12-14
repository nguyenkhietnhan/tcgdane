# Implementation Plan: Automatic build version tag

**Branch**: `tickets/SCRUM-67` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-67-build-version-tag/spec.md`

## Summary

A GitHub Actions workflow tags every push to `dev` (`v<next>-dev.N`) and `main` (`v<next>` plus a GitHub Release). The next-version logic is a small dependency-free TypeScript module, unit tested with Vitest and run by the workflow through Node's type stripping (the same way `scripts/import-catalog.ts` runs). The app build resolves its version from the tag on the built commit (falling back to the short commit SHA), exposes it as `NEXT_PUBLIC_APP_VERSION`, shows it in a new minimal footer and sets it as the Sentry `release` in the shared `monitoringOptions()`. A dry-run script prints the historical backfill tags; the owner pushes them.

## Technical Context

**Language/Version**: TypeScript on Node.js 24 (apps/web), GitHub Actions YAML, one bash script

**Primary Dependencies**: none new (Next.js 16, `@sentry/nextjs`, Vitest already present); the workflow uses `gh` and `git`, preinstalled on runners

**Storage**: git tags and GitHub Releases only

**Testing**: Vitest for the version computation, the version lookup and the monitoring `release`; Playwright for the footer (TC-003); the workflow is verified after merge (quickstart)

**Target Platform**: GitHub Actions runner, Vercel build, browser

**Project Type**: web application (existing monorepo) plus CI

**Performance Goals**: N/A; the build adds one GitHub API call with a short timeout

**Constraints**: free tiers only; no secret in a file, log or commit; the workflow commits nothing to `main`; build must never fail because of the lookup

**Scale/Scope**: one workflow, 3 small modules, 1 component, 1 script, docs

## Constitution Check

| Principle | Status |
|---|---|
| I. Decisions table authoritative | Pass: no product decision touched |
| II. MVP scope | Pass: a footer text only |
| III-V. Data model, prices, money | N/A |
| VI. Secrets in env vars, never committed | Pass: deploy hook URLs and the optional token are secrets; only names go in `.env.example` |
| VII. Free tiers, simple | Pass: Actions and Vercel free tiers; no new dependency |
| Workflow gates | Pass: lint, type check and tests stay green; `CLAUDE.md` updated |

Re-check after design: no violations.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-67-build-version-tag/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/release-workflow.md
└── tasks.md
```

### Source Code (repository root)

```text
.github/workflows/release.yml            # new: tag, Release, redeploy hook
scripts/backfill-version-tags.sh         # new: dry-run list and commands for the historical tags
apps/web/
├── scripts/next-version.ts              # new: CLI used by the workflow (reads tags on stdin)
├── scripts/build.ts                     # new: resolves the version, then runs `next build`
├── src/lib/release/next-tag.ts          # new: pure next-tag computation
├── src/lib/release/app-version.ts       # new: tag lookup with short-SHA fallback
├── src/components/shell/Footer.tsx      # new: minimal footer
├── src/app/layout.tsx                   # edit: render the footer
├── src/lib/monitoring.ts                # edit: add `release`
├── next.config.ts                       # edit: expose NEXT_PUBLIC_APP_VERSION
├── package.json                         # edit: build script
├── .env.example                         # edit: variable names
└── tests/                               # new unit tests
e2e/web/regression/footer/               # new: footer spec (TC-003, written in the Playwright step)
CLAUDE.md                                # edit: document the process
```

**Structure Decision**: keep the pure logic under `apps/web/src/lib/release/` so Vitest (which only runs in `apps/web`) covers it, and keep it free of imports so Node can run it directly in the workflow.

## Complexity Tracking

No violations.
