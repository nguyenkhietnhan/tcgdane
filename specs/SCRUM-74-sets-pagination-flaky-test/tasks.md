# Tasks: Stable Sets pagination browser test

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Phase 1: User Story 1 - A failed test run means a real problem (P1)

**Independent test**: `planning/testcases/SCRUM-74_TestCases.md`

- [x] T001 [US1] Move `SCRUM-23 TC-004` from `e2e/web/regression/sets/sets-list.spec.ts` to `e2e/web/regression/sets/sets-pagination.alone.spec.ts`, same title, one read of each page, no `toPass`
- [x] T002 [US1] In `e2e/web/playwright.config.ts` add the `run-last-gate` project (no tests, teardown `alone`) and the `alone` project (`**/*.alone.spec.ts`, 1 worker); make `tickets` and `regression` depend on the gate and `regression` ignore alone files
- [x] T003 [US1] Document alone tests in `e2e/web/CLAUDE.md` and correct the repeat step comment in `.github/workflows/ci.yml`

## Phase 2: Checks

- [x] T004 Run `npm run lint`, `npm run typecheck`, `npm test`
- [x] T005 Run test cases TC-001 to TC-007 against a local Supabase
