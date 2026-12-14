# Tasks: Fix home page prerender error and pin Node version

**Input**: spec.md, plan.md, research.md, quickstart.md in `specs/SCRUM-49-fix-home-prerender-date-now/`

## Phase 1: User Story 1 - Home page loads without a runtime error (P1)

**Independent test**: build and start; no "unstable value Date.now()" text; account menu states unchanged.

- [X] T001 [US1] In `apps/web/src/components/shell/TopBar.tsx`, `AccountSlot`: import `connection` from `next/server` and `await connection()` before `createClient()`, so the session read is always at request time; keep the signed-out fallback in the catch (FR-001, FR-003, FR-004)
- [X] T002 [US1] Run the build and start checks in `specs/SCRUM-49-fix-home-prerender-date-now/quickstart.md` steps 1-2 (Supabase variables set to an unreachable address) and confirm no `Date.now()` error on `/`, `/sets`, `/explore`, `/sign-in`, `/portfolio` (FR-002)
- [X] T003 [US1] Update the top bar sentence in `apps/web/CLAUDE.md` ("The top bar reads the user behind Suspense") to say it also defers the read to request time with `connection()`

## Phase 2: User Story 2 - Node pinned to 24.x (P2)

**Independent test**: all three package files say `24.x`; install, lint, type check, tests pass.

- [X] T004 [P] [US2] Set `engines.node` to `24.x` in `package.json` (FR-005)
- [X] T005 [P] [US2] Set `engines.node` to `24.x` in `apps/web/package.json` (FR-005)
- [X] T006 [P] [US2] Set `engines.node` to `24.x` in `e2e/web/package.json` (FR-005)
- [X] T007 [US2] Run `npm install` to refresh the lockfile only if it records the engines range; then `npm run lint`, `npm run typecheck`, `npm test` and confirm they pass (SC-002)

## Dependencies

T001 before T002 and T003. T004-T006 are independent of Phase 1. T007 last.
