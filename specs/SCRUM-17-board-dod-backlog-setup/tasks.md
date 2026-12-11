# Tasks: Board, Definition of Done and Backlog Setup

**Input**: `specs/SCRUM-17-board-dod-backlog-setup/` (spec.md, plan.md, research.md, data-model.md, quickstart.md)

Format: `- [ ] ID [P] [Story] Description with file path`. [P] = can run in parallel.

## Phase 1: Foundational

- [x] T001 Read the DoD wording in `planning/tcgdane-sprint-plan.md` (section 0) and `.specify/memory/constitution.md` (Development Workflow and Quality Gates), and list the items to carry over.

## Phase 2: User Story 1 - A written Definition of Done (P1)

**Goal**: one DoD document, linked from three places. **Independent test**: quickstart steps 3 and 4.

- [x] T002 [US1] Create `planning/definition-of-done.md`: the DoD items, each with how it is checked; the six board columns with the meanings of Code Review and In Testing; the analytics item marked "applies once analytics exists"; a line saying the constitution wins if wording differs.
- [x] T003 [P] [US1] Add a link to `planning/definition-of-done.md` in `planning/tcgdane-sprint-plan.md` (section 0, Definition of Done line).
- [x] T004 [P] [US1] Add a link to it in `README.md`.
- [x] T005 [P] [US1] Add it to the "Source of truth" list in `CLAUDE.md`.

## Phase 3: User Story 2 - A complete, consistent backlog (P1)

**Goal**: plan, CSV and Jira agree on 34 stories. **Independent test**: quickstart steps 1, 2 and 5.

- [x] T006 [US2] Write `tests/backlog-sync.test.ts`: parse the backlog table in `planning/tcgdane-sprint-plan.md` (section 6) and `planning/tcgdane-backlog.csv`; check same story IDs, and same points, sprint and dependencies per story. Run it and fix any real difference in the plan and CSV together.
- [x] T007 [US2] Read the 34 Jira stories (SCRUM-13 to SCRUM-46: key, summary, points, sprint, description) and compare with the plan: story present once, points and sprint equal, description non-empty with testable conditions matching the plan's criteria. Save the result as a table in `.specify/run/SCRUM-17-backlog-check.md` (ignored by git) for the PR.
- [x] T008 [US2] For each Jira story with a missing or weaker description, copy the plan's criteria into the Jira description (descriptions only; no deletes, no board changes). Repeat T007 until zero differences.

## Phase 4: User Story 3 - Board columns (P2)

- [x] T009 [US3] Check that the column names in `planning/definition-of-done.md` and `planning/tcgdane-sprint-plan.md` are identical to the six the owner confirmed (Backlog, To Do, In Progress, Code Review, In Testing, Done).

## Phase 5: Polish

- [x] T010 Run `npm run lint`, `npm run typecheck`, `npm test`.
- [x] T011 Mention SCRUM-4 "Subtask 2.1" (stray, left alone) in the PR description for the owner.

## Dependencies

T001 → T002 → T003, T004, T005 (parallel) → T009. T006 and T007 are independent of US1; T008 follows T007. T010 last.

## Strategy

US1 and US2 are both P1 and small; do US1, then US2, then T009 and the checks. MVP = US1 plus the guard test.
