# Tasks: Clear the Vercel build warnings on dev

**Input**: specs/SCRUM-73-clear-vercel-build-warnings/ (plan.md, spec.md, research.md, quickstart.md)

## Phase 1: User Story 1 - No module-type warning, no suppression flag (Priority: P1)

**Goal**: explicit module type, flag removed, all checks green.

**Independent Test**: quickstart steps 2-6.

- [x] T001 [US1] Add `"type": "module"` to `apps/web/package.json`
- [x] T002 [US1] Run `npm run lint`, `npm run typecheck`, `npm test`; where `__dirname` breaks (`apps/web/vitest.config.ts`, `apps/web/tests/backlog-sync.test.ts`, `apps/web/tests/catalog/map.test.ts`, or a config file), replace it with `import.meta.dirname`
- [x] T003 [US1] Remove `--disable-warning=MODULE_TYPELESS_PACKAGE_JSON` from the `build`, `import:catalog` and `time:search` scripts in `apps/web/package.json`
- [x] T004 [P] [US1] Remove the same flag from the `next-version.ts` line in `.github/workflows/release.yml`
- [x] T005 [US1] Run `npm run build` and the script checks of quickstart steps 5-6; confirm no `MODULE_TYPELESS_PACKAGE_JSON` output and `git grep "disable-warning"` finds no match in scripts, workflows or docs

## Phase 2: User Story 2 - Vercel Node version (Priority: P2)

**Goal**: owner sets Vercel Node.js Version to 24.x.

- [ ] T006 [US2] MANUAL (owner): set Vercel Project Settings > Node.js Version to 24.x, then check the next dev build log has no Node version warning; list this in the PR "Manual steps"

## Phase 3: User Story 3 - cache-dir documented (Priority: P3)

- [x] T007 [US3] Grep the repo for `cache-dir` (including `.npmrc`, workflows, `vercel.json`) and add a Jira comment on SCRUM-73 with the cause (assumed injected by Vercel's build environment) and the decision (known, not fixable here, left as is)

## Phase 4: Polish

- [x] T008 Update docs only if they mention the flag or the typeless warning (`CLAUDE.md`, `apps/web/CLAUDE.md`); run the full set of checks once more

## Dependencies

T001 -> T002 -> T003 -> T005; T004 parallel with T003. T006 and T007 are independent of code.
