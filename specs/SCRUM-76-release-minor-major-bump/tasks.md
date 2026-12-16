# Tasks: Release to main as a minor or major version

**Input**: Design documents from `specs/SCRUM-76-release-minor-major-bump/`

## Phase 1: User Story 1 - A marked merge releases the next minor or major (P1)

**Independent test**: `npm test -- tests/release` and the quickstart commands.

- [X] T001 [US1] Add failing tests for the marker parsing (end of first line, trailing spaces, body, mid-subject, unknown values, CRLF) in `apps/web/tests/release/next-tag.test.ts`
- [X] T002 [US1] Add failing tests that run the script (message marker, `--bump` wins, no marker, `dev` ignores it, message equal to a flag) in `apps/web/tests/release/next-version.test.ts`
- [X] T003 [US1] Add `bumpFromMessage` to `apps/web/src/lib/release/next-tag.ts`, keeping it free of imports
- [X] T004 [US1] Use `COMMIT_MESSAGE` when `--bump` is not given in `apps/web/scripts/next-version.ts`
- [X] T005 [US1] On push pass the head commit message and no `--bump`; keep `--bump` for runs by hand and the existing-tag check, in `.github/workflows/release.yml`

## Phase 2: User Story 2 - The regression run releases with the chosen bump (P2)

**Independent test**: read the skill for each bump. Needs Phase 1.

- [X] T006 [US2] Bump argument, state fields `bump` and `expected_tag`, stop on other values, resume rules in `.claude/skills/run-regression-test/SKILL.md`
- [X] T007 [US2] Expected tag, confirmation (decline: comment, stop) and marked merge subject in step 5 of `.claude/skills/run-regression-test/SKILL.md`
- [X] T008 [US2] Check, ticket comment and final report use the expected tag (steps 5.5, 6, final report) in `.claude/skills/run-regression-test/SKILL.md`

## Phase 3: User Story 3 - The new flow is documented (P3)

- [X] T009 [P] [US3] Describe the flow under "Build versions" in `CLAUDE.md`

## Phase 4: Polish

- [X] T010 Run the quickstart commands, `npm run lint`, `npm run typecheck` and `npm test`

## Dependencies

US1 → US2 → US3 (US3 only needs the behaviour to be settled). MVP: Phase 1.

## Review fixes (round 1)

- [X] T011 After the confirmation, work out the tag again and merge with `--match-head-commit` in `.claude/skills/run-regression-test/SKILL.md`
- [X] T012 Lowercase the bump argument in `.claude/skills/run-regression-test/SKILL.md`
- [X] T013 Name the bug fixes beside the build in the release line of `.claude/skills/run-regression-test/SKILL.md`

## Review fixes (round 2)

- [X] T014 Read a lone bump word as `latest` and reject other non-versions in `.claude/skills/run-regression-test/SKILL.md`
- [X] T015 Stop when the build is already in `main`, in `.claude/skills/run-regression-test/SKILL.md`
- [X] T016 Let a yes reply continue without `AskUserQuestion` in `.claude/skills/run-regression-test/SKILL.md`
- [X] T017 Drop the bump from the ticket and PR body and wait for the release run in `.claude/skills/run-regression-test/SKILL.md`

## Review fixes (round 3)

- [X] T018 Retry the release run lookup, re-run a cancelled or failed run, and stop if the tag is still missing, in `.claude/skills/run-regression-test/SKILL.md`

## Review fixes (round 4)

- [X] T019 Decide the release check from the tags on the merge commit, one action for each case, in `.claude/skills/run-regression-test/SKILL.md`
- [X] T020 Stop when the GitHub Release for the tag is missing, in `.claude/skills/run-regression-test/SKILL.md`
- [X] T021 Also stop when a merged pull request from `<BR>` into `main` exists, in `.claude/skills/run-regression-test/SKILL.md`
