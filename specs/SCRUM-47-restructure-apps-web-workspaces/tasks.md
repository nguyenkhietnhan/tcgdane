# Tasks: Restructure the repository into apps/web and npm workspaces

**Input**: `specs/SCRUM-47-restructure-apps-web-workspaces/` (spec, plan, research, quickstart). Test cases: `planning/testcases/SCRUM-47_TestCases.md`.
**Tests**: No new test code; existing Vitest and pgTAP tests must keep passing. `[P]` = can run in parallel.

## Phase 1: Setup

- [x] T001 Baseline on clean tree: run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and note that all pass
- [x] T002 Read the Next.js workspace/`outputFileTracingRoot` guide in `node_modules/next/dist/docs/` (required by `AGENTS.md`) before touching `next.config.ts`

## Phase 2: Foundational (blocks all stories)

- [x] T003 `git mv` `src`, `tests`, `next.config.ts`, `vitest.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vercel.json`, `.env.example` into `apps/web/`; delete `.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo` at the root
- [x] T004 Create `apps/web/package.json` (`@tcgdane/web`, app dependencies and scripts from the root `package.json`) and reduce root `package.json` to `private`, `workspaces: ["apps/*","e2e/*"]`, `engines`, the `supabase` devDependency and forwarding scripts (`dev`, `build`, `start`, `lint`, `typecheck`, `test`)
- [x] T005 Regenerate `package-lock.json` once with `npm install` at the root; check the diff shows no version changes; move the local `.env.local` into `apps/web/`
- [x] T006 Split `AGENTS.md`: Next.js guide block to `apps/web/AGENTS.md`, short root `AGENTS.md` with a pointer

**Checkpoint**: `npm ci` works at the root.

## Phase 3: User Story 1 - Work from the root as before (P1)

**Independent test**: TC-001, TC-002, TC-003, TC-007.

- [x] T007 [US1] Fix the path in `apps/web/tests/backlog-sync.test.ts` to `"..", "..", "..", "planning"` and check other tests in `apps/web/tests/` for paths outside the app
- [x] T008 [US1] Verify `@/` alias, `include` and Vitest config in `apps/web/tsconfig.json` and `apps/web/vitest.config.ts` still resolve; add `outputFileTracingRoot` in `apps/web/next.config.ts` only if the build warns
- [x] T009 [US1] Run `npm run lint`, `typecheck`, `npm test`, `npm run build` from the root; run `npm run dev` and open `/` and `/sign-up`
- [x] T010 [US1] Check `git log --follow` on a moved source file and a moved test file shows earlier history

## Phase 4: User Story 2 - Automatic checks keep protecting the code (P1)

**Independent test**: TC-004, TC-005, TC-006.

- [x] T011 [US2] Update `scripts/eslint-hook.mjs` to run ESLint from the nearest folder with `eslint.config.mjs`, path relative to it; keep behaviour for files with no config as before
- [x] T012 [US2] Test the hook: write a file under `apps/web/src` with a deliberate lint error, confirm it is blocked, then remove it
- [x] T013 [US2] Review `.github/workflows/ci.yml`: keep job names `checks` and `database`, root `npm ci` and script names; change only what the move requires (no `paths:` filters)
- [x] T014 [P] [US2] Check `scripts/check-preview.sh` and `.gitignore` for hard-coded old paths and fix them
- [x] T015 [US2] Run `npx supabase db start` and `npx supabase test db` from the root if Docker is available

## Phase 5: User Story 3 - Docs describe the new layout (P2)

**Independent test**: TC-008, TC-009, TC-012.

- [x] T016 [US3] Create `apps/web/CLAUDE.md` with the app rules (Next.js 16, Sentry, CSS Modules, sign-up, `@/` alias, Vitest, `.env.local` copy step) and make root `CLAUDE.md` general: folder map, commands, source of truth, workflow, hooks; keep it consistent with `.specify/memory/constitution.md`
- [x] T017 [P] [US3] Update `README.md` (layout, commands, env file location)
- [x] T018 [P] [US3] Update `planning/definition-of-done.md`, `supabase/README.md`, `.specify/templates/*.md` and `.claude/skills/*/SKILL.md` where they name old paths (do not edit `specs/` history or other tickets' reports)
- [x] T019 [US3] Search current docs for old root paths (`src/`, `tests/`, root `.env.example`, root config names); fix any match; excluding `specs/`

## Phase 6: User Story 4 - Deploys keep working (P2, manual)

**Independent test**: TC-010, TC-011, TC-016.

- [ ] T020 [US4] MANUAL (owner, Vercel dashboard): set Root Directory to `apps/web` with "Include source files outside of the Root Directory" on, just before merging; then run `scripts/check-preview.sh <PR>`. Stays unticked in this run
- [ ] T021 [US4] MANUAL (owner, after merge): confirm the `main` deploy on Vercel. Stays unticked in this run

## Phase 7: Polish

- [x] T022 Final run from root: lint, typecheck, test, build; `git status` shows no stray or secret files (`.env.local` stays ignored)
- [x] T023 Mention `planning/testcases/SCRUM-47_TestCases.md` and the manual steps in the PR description

## Dependencies

Phase 1 → Phase 2 → US1 → US2 → US3 (docs describe the final state) → manual US4 → Polish. T014, T017, T018 can run in parallel with their phase's other tasks.

## Implementation strategy

One pull request, as the plan requires. The MVP is Phase 2 plus US1; US2 must also land in the same PR so CI and the hook do not break.
