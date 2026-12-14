# Tasks: Tidy the SCRUM-23 set browsing Playwright tests

**Input**: `specs/SCRUM-53-tidy-set-browsing-tests/` (spec.md, plan.md, research.md, quickstart.md)

Format: `- [ ] T### [P?] [US?] Description with file path`. Paths are from the repository root.

## Phase 1: Setup

- [x] T001 Confirm the baseline: run `npm run lint` and `npm run typecheck` and note the number of tests from `npx playwright test --list` in `e2e/web` (used by FR-008)

## Phase 2: User Story 1 - A failed seed leaves no data behind (P1)

**Independent test**: make a seed request fail on purpose; no rows from the run remain, and an existing game is kept.

- [x] T002 [US1] In `e2e/web/helpers/browse-seed.ts`, make `seedSets` record what it creates (game id when it made the game, set ids, product and variant ids) and, on any failure, delete only that through the same delete steps as `removeSets`, ignore errors from the cleanup, and rethrow the original error. Never delete an existing game (`ownsGame` false). Update the file's header comment.
- [x] T003 [US1] Make `removeSets` safe for partial state (no sets, no products) in `e2e/web/helpers/browse-seed.ts`

## Phase 3: User Story 2 - Stronger checks (P2)

- [x] T004 [P] [US2] In `e2e/web/regression/sets/sets-list.spec.ts` TC-004, after going to page 2, also assert `sets.previousLink` is visible
- [x] T005 [P] [US2] In `e2e/web/tickets/SCRUM-23/TC-014_card-link.spec.ts`, read the first card link's `href` before clicking and assert the opened path equals it (keep the pattern check)

## Phase 4: User Story 3 - Tidier test code (P3)

- [x] T006 [P] [US3] Remove the unused `numberedCards` import from `e2e/web/tickets/SCRUM-23/` TC-006, TC-007, TC-009, TC-014, TC-016 and TC-019 (TC-014 is edited in T005; do both in one pass)
- [x] T007 [P] [US3] In `e2e/web/tickets/SCRUM-23/TC-010_page-in-address.spec.ts`, close each browser context in a `finally` block

## Phase 5: User Story 4 - Stability check in CI (P3)

- [x] T008 [US4] In `.github/workflows/ci.yml`, add a step to the `e2e-web` job after the normal end-to-end step, with the same environment variables, that runs the specs in `regression/sets` and `tickets/SCRUM-23` with `--repeat-each=3 --retries=0`; leave the normal step unchanged
- [x] T009 [US4] Add a line about the repeat step and the seed cleanup to the set browsing note in `e2e/web/CLAUDE.md`

## Phase 6: Verify

- [ ] T010 Run `npm run lint`, `npm run typecheck`, and (if Docker is available) the touched specs with `--repeat-each=3 --retries=0`; confirm the test count equals T001 and nothing is skipped (lint and type check done locally; the repeat run of the specs is left to the e2e-web CI job: only the database container runs locally, not the API)
- [ ] T011 Check the failed-seed behaviour once with a temporary, uncommitted change (quickstart step 4); revert it (manual, needs the full local Supabase)

## Dependencies

T001 first; T002 before T003; T004, T005, T006, T007 are independent of each other; T008 independent; T010 and T011 last.
