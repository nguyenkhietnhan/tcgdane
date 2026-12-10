# Implementation Plan: Delivery Pipeline (F-01: Repo, CI/CD, Hosting)

**Branch**: `tickets/SCRUM-13` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-13-repo-ci-cd-hosting/spec.md`

## Summary

Add an empty Next.js (TypeScript) app to the existing repository, with `lint`, `typecheck` and `test` scripts and one real smoke test. Run those checks in a GitHub Actions workflow on every pull request and push to `main`. Connect the repository to Vercel's free plan so `main` deploys to production and each pull request gets a preview. Keep secrets out of git through ignore rules and a names-only `.env.example`. Document the commands in `CLAUDE.md` and `README.md`. See [research.md](research.md) for the decisions.

## Technical Context

**Language/Version**: TypeScript on Node.js 24 (the version on the owner's machine; CI pins the same major)

**Primary Dependencies**: Next.js (App Router, current stable at scaffold time), ESLint, Vitest

**Storage**: N/A (database arrives with F-02)

**Testing**: Vitest with one smoke test. End-to-end tests are left to Q-01.

**Target Platform**: Web, hosted on Vercel (Hobby plan); CI on GitHub Actions

**Project Type**: web-application (single Next.js project at the repository root)

**Performance Goals**: Production updated within 10 minutes of a merge; checks and preview within 10 minutes of a pull request update (SC-001, SC-002)

**Constraints**: Free tiers only (D12); no secret in git; scaffold must not overwrite `README.md`, `CLAUDE.md`, `planning/`, `.claude/`, `.specify/`

**Scale/Scope**: One developer, one placeholder page, one test, one workflow

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Note |
|---|---|---|
| I. Decisions table authoritative | Pass | Plan follows D12 (free tiers). No decision is contradicted. |
| II. MVP scope discipline | Pass | No scanner, social, billing or extra sign-in. English-only placeholder page. |
| III. Game-agnostic data model | Pass / N/A | No schema in this story. |
| IV. Pluggable price data | N/A | No price code. |
| V. Money and currency | N/A | No money calculation. |
| VI. Secrets in environment variables | Pass | `.env*` ignored, `.env.example` lists names only, real values only in Vercel and GitHub settings. |
| VII. Free tiers, solo-operable | Pass | Vercel Hobby, GitHub Actions on a private repo within free minutes, one codebase. |
| Stack constraint | Pass | Next.js on Vercel as planned. Vitest and GitHub Actions are additions, not departures. |
| Quality gates | Pass | Delivers the "CI green, deployed to preview" gate. Sentry condition waits for F-04. |
| Workflow: README/CLAUDE.md | Pass | Both updated as part of this story (FR-012). |

No violations, so Complexity Tracking is empty. Re-check after Phase 1: still passes. The design adds no service beyond GitHub and Vercel.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-13-repo-ci-cd-hosting/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ci-pipeline.md
└── tasks.md             # Created by /speckit-tasks
```

### Source Code (repository root)

```text
.github/
└── workflows/
    └── ci.yml           # lint, typecheck, test on pull_request and push to main
src/
└── app/
    ├── layout.tsx
    └── page.tsx         # placeholder page
tests/
└── smoke.test.ts        # one real test
.env.example             # variable names only
.gitignore               # adds node_modules, .next, .env*
eslint.config.mjs
vitest.config.ts
tsconfig.json
next.config.ts
package.json             # scripts: dev, build, lint, typecheck, test
```

**Structure Decision**: A single Next.js project at the repository root, next to the existing `planning/`, `.claude/` and `.specify/` folders. Files are scaffolded in a temporary folder and copied in, so `README.md` and `CLAUDE.md` are not overwritten.

## Complexity Tracking

No violations to justify.
