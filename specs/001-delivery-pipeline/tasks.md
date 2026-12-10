---

description: "Task list for the delivery pipeline (F-01 / SCRUM-13)"
---

# Tasks: Delivery Pipeline (F-01: Repo, CI/CD, Hosting)

**Input**: Design documents from `/specs/001-delivery-pipeline/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ci-pipeline.md, quickstart.md

**Tests**: The spec requires one real smoke test (FR-007), included in Phase 2. No other tests are requested. Verification uses the scenarios in `quickstart.md`.

**Organization**: Tasks are grouped by user story. Every change reaches `main` through a pull request (FR-008), so the work happens on branch `tickets/SCRUM-13`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story the task belongs to (US1 to US4)
- Paths are relative to the repository root

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Protect the repository from secrets, then create the app skeleton without overwriting existing files.

- [X] T001 Extend `.gitignore` with `node_modules`, `.next`, `.env*` and an exception `!.env.example`, keeping the existing `.claude/settings.local.json` line. Commit this before any env file exists (research R6).
- [X] T002 Scaffold a Next.js TypeScript app (App Router, `src/` directory, ESLint, no Tailwind needed) in a temporary folder outside the repository, using the scratchpad directory (research R5).
- [X] T003 Copy the scaffolded files into the repository root (`package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`), without overwriting `README.md`, `CLAUDE.md`, `planning/`, `.claude/` or `.specify/`. Merge any scaffold `.gitignore` entries missing from T001 into `.gitignore`.
- [X] T004 Replace the starter content of `src/app/page.tsx` with a minimal English-only placeholder page (title "TCG Dane"), and remove unused starter assets and styles.

**Checkpoint**: `npm ci` and `npm run dev` work, and the placeholder page loads.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The scripts and the smoke test that CI, deploy and docs all rely on (contracts/ci-pipeline.md).

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Add the `typecheck` script (`tsc --noEmit`) and confirm `dev`, `build` and `lint` scripts exist in `package.json`.
- [X] T006 Install Vitest as a dev dependency and add `vitest.config.ts` and a `test` script in `package.json` that runs once, not in watch mode.
- [X] T007 [P] Add one real smoke test in `tests/smoke.test.ts` that asserts something about project code (for example the placeholder page's exported title), not a bare `expect(true)`.
- [X] T008 Verify locally that `npm run build`, `npm run lint`, `npm run typecheck` and `npm test` all pass. Then confirm `npm test` exits non-zero with the smoke test temporarily removed, and with it deliberately broken, and restore it (FR-006, quickstart step 2).
- [X] T009 Set the Node.js version in `package.json` (`engines`, major 24) so CI and Vercel use the same major version.

**Checkpoint**: Foundation ready. All four commands pass locally.

---

## Phase 3: User Story 1 - A merged change goes live by itself (Priority: P1) 🎯 MVP

**Goal**: A merge into `main` updates the production address with no manual step.

**Independent Test**: Merge a visible text change and see it on the production address within 10 minutes (quickstart step 4).

- [ ] T010 [US1] Confirm the owner has a Vercel account linked to GitHub on the free Hobby plan, and note the plan terms against the intended use (research R3). Ask the owner if this cannot be checked from the terminal. **Open:** Vercel account is linked and deploys work (project under team `nkn0704`), but the Hobby plan cannot be confirmed from the terminal. Owner to confirm.
- [X] T011 [US1] Import the `nguyenkhietnhan/tcgdane` repository in Vercel with the Next.js preset, production branch `main`, and no environment variables yet.
- [X] T012 [US1] Open a pull request from `tickets/SCRUM-13` to `main` with the work from Phases 1 and 2, merge it once the Vercel preview builds, and confirm the production address shows the placeholder page.
- [X] T013 [US1] Make a visible change to the title in `src/app/page.tsx` on a new branch, merge it through a pull request, and confirm the production address shows it within 10 minutes (SC-001).
- [X] T014 [US1] Check that a build failure keeps the previous production version online (FR-003): on a throwaway branch, break the build and confirm that Vercel reports the failure in the preview only. Do not merge it.

**Checkpoint**: User Story 1 works on its own. Production updates on merge.

---

## Phase 4: User Story 2 - Bad changes are caught before release (Priority: P2)

**Goal**: Lint, type check and tests run on every pull request and push to `main`, and any failure fails the run.

**Independent Test**: Open a pull request with a deliberately failing test, see the checks fail, then fix it and see them pass (quickstart step 2).

- [X] T015 [US2] Create `.github/workflows/ci.yml` triggered on `pull_request` and on `push` to `main`, using the Node.js 24 setup, `npm ci`, then separate steps for `npm run lint`, `npm run typecheck` and `npm test` (contracts/ci-pipeline.md). Give the job a stable name for later branch rules.
- [X] T016 [US2] Open a pull request and confirm that the workflow runs and that its three steps show separately (US2 scenario 1). Confirm that it also runs after merging to `main` (US2 scenario 2).
- [X] T017 [US2] On a throwaway branch, introduce in turn a lint error, a type error and a failing test, and confirm that each makes the workflow fail (SC-003). Do not merge these.
- [X] T018 [US2] Check whether GitHub's free plan can require this check before merging on a private repository (research R4). If it can, enable a rule on `main` that requires a pull request and the passing CI check. If it cannot, record "merge only on green checks" as the owner's rule, to be written in T024.

**Checkpoint**: User Stories 1 and 2 both work. A red check is visible before merge.

---

## Phase 5: User Story 3 - Each pull request can be tried on its own address (Priority: P3)

**Goal**: Each pull request has its own preview address that tracks its latest push, and production stays unchanged.

**Independent Test**: Open a pull request with a visible change, load the preview, and confirm production is unchanged (quickstart step 3).

- [X] T019 [US3] Open a pull request with a visible text change in `src/app/page.tsx`, and confirm that a preview address appears on the pull request and loads the change (US3 scenario 1).
- [X] T020 [US3] Push a second change to the same pull request and confirm that the preview shows the latest version (US3 scenario 2).
- [X] T021 [US3] Confirm that the production address does not show the unmerged change (US3 scenario 3), then close the pull request without merging. Checked on PR #4 before merge: production did not show the change. The PR was then merged for T013 instead of closed.

**Checkpoint**: Previews work independently of the other stories.

---

## Phase 6: User Story 4 - Secrets stay out of the code, and the setup is documented (Priority: P4)

**Goal**: No secret can be committed by accident, and the commands and setup rules are written down.

**Independent Test**: A dummy `.env.local` does not appear in `git status`, and the documented commands work from a fresh clone (quickstart steps 1, 5 and 6).

- [X] T022 [P] [US4] Create `.env.example` listing variable names only (empty for now), with a comment saying real values live in `.env.local`, in Vercel project settings, and in GitHub repository secrets. Follow the Environment variable list in data-model.md (`name`: name only, never a value).
- [X] T023 [US4] Create a dummy `.env.local` with a fake value and confirm it is absent from `git status`, while `.env.example` is tracked. Then delete `.env.local`. Search the git history for secret-like values and confirm there are none (SC-004).
- [X] T024 [P] [US4] Update `CLAUDE.md`: replace the "no build, lint or test commands yet" statement under "Repository state" with the real `dev`, `build`, `lint`, `typecheck` and `test` commands and the CI and hosting setup.
- [X] T025 [P] [US4] Update `README.md`: set the F-01 status to landed, list the commands, and state the "merge only on green checks" rule if T018 found it cannot be enforced.
- [X] T026 [US4] Follow the commands in `README.md` from a fresh clone in an empty folder and confirm that the app runs and all checks pass in under 15 minutes (SC-006).

**Checkpoint**: All four user stories work.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final checks across stories and project bookkeeping.

- [X] T027 Run all six scenarios in `specs/001-delivery-pipeline/quickstart.md` end to end and record any deviation.
- [ ] T028 Confirm that GitHub and Vercel are both on free plans and nothing in the pipeline is billed (SC-005, FR-011). **Open:** GitHub side is free. Vercel plan needs the owner to confirm (same as T010).
- [X] T029 If the plan, points, sprint or status of SCRUM-13 changed during the work, update both `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`. No change to plan, points or sprint; status stays To Do until Done.
- [ ] T030 Merge the final pull request once checks are green, with a description from the `write-pr-description` skill, and move SCRUM-13 to Done once the Definition of Done is met. The Sentry condition waits for F-04. **Status:** the pull requests were merged on green checks. Moving SCRUM-13 to Done waits for the owner (Vercel plan, T010) and the Sentry condition (F-04).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies. T001 must come before any env file is created.
- **Foundational (Phase 2)**: Depends on Setup. It blocks all user stories.
- **User Stories (Phases 3 to 6)**: Depend on Phase 2.
- **Polish (Phase 7)**: Depends on all user stories.

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2. No dependency on other stories.
- **US2 (P2)**: Starts after Phase 2. Its pull request tests are easier once US1's Vercel import exists, but the workflow does not depend on it.
- **US3 (P3)**: Needs the Vercel import from T011 (US1).
- **US4 (P4)**: Starts after Phase 2. T025 uses the outcome of T018 (US2).

### Within Phases

- T001 → T002 → T003 → T004.
- T005 → T006 → T007 → T008, T009 after T005.
- Within US1, T010 → T011 → T012 → T013 → T014.

### Parallel Opportunities

- T007 can run beside T009 after T006.
- T022, T024 and T025 touch different files and can run in parallel.
- US2 (T015) and US4 (T022, T024) can proceed while US1 waits on hosting setup.

## Parallel Example: User Story 4

```text
Task: "Create .env.example listing variable names only"        (.env.example)
Task: "Update CLAUDE.md with the real commands"                (CLAUDE.md)
Task: "Update README.md with the F-01 status and commands"     (README.md)
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete Phase 3 (Vercel import and first deploy).
3. **Stop and validate**: merge a visible change and see it on production.

### Incremental Delivery

1. Setup and Foundational give a working local app.
2. US1 puts it on the internet.
3. US2 adds the checks, so every later change is gated.
4. US3 confirms previews, with US4 closing out secrets and documentation.
5. Target finish: 2026-12-11, the end of Sprint 0.

## Notes

- All work happens on `tickets/SCRUM-13` and reaches `main` through a pull request.
- Throwaway branches used to break checks must not be merged.
- Commit after each task or logical group.
- If the Vercel account or plan terms (T010) are a problem, stop and ask the owner before continuing.
