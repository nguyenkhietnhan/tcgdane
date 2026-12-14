# Tasks: Automatic build version tag

**Input**: Design documents in `specs/SCRUM-67-build-version-tag/` (plan.md, spec.md, research.md, data-model.md, contracts/release-workflow.md, quickstart.md)

**Tests**: Unit tests are requested by the spec and test cases (TC-004, TC-008, TC-012). The footer Playwright spec (TC-003) is written in the pipeline's Playwright step, not here.

Format: `- [ ] T### [P?] [Story?] Description with file path`

## Phase 1: Setup

- [x] T001 Add the variable names `NEXT_PUBLIC_APP_VERSION`, `GITHUB_TOKEN` (optional, for the build's tag lookup), `VERCEL_DEPLOY_HOOK_PROD` and `VERCEL_DEPLOY_HOOK_DEV` (names only, with comments) to `apps/web/.env.example`

## Phase 2: Foundational

- [x] T002 Implement the pure function `nextTag({ tags, branch, bump })` in `apps/web/src/lib/release/next-tag.ts` per research R2 (stable base only, numeric ordering, bump rules, dev counter, error when no stable tag); no imports
- [x] T003 [P] Unit tests for `nextTag` in `apps/web/tests/release/next-tag.test.ts`: patch, minor, major on `main`; dev counting; dev after `v0.3.0` gives `v0.3.1-dev.1`; pre-release never the base; `0.2.15-dev.3` sorts below `0.2.15`; no stable tag throws; ten-valued patch numbers sort numerically (covers TC-004, TC-007, TC-015)

## Phase 3: User Story 1 - Name the exact build (P1)

**Goal**: tags exist for every merge and the footer shows the version.
**Independent test**: quickstart steps 3 and 4.

- [x] T004 [US1] Implement the CLI `apps/web/scripts/next-version.ts` per `contracts/release-workflow.md` (stdin tags, `--branch`, `--bump`, stdout tag, exit 1 on error)
- [x] T005 [US1] Implement `resolveAppVersion` in `apps/web/src/lib/release/app-version.ts` per research R5 (GitHub matching-refs lookup, annotated tags resolved, 5 s timeout, optional token, fallback to the 7-character SHA, empty when no SHA); inject `fetch` for tests
- [x] T006 [P] [US1] Unit tests for `resolveAppVersion` in `apps/web/tests/release/app-version.test.ts`: tag found on `main`, highest dev tag on `dev`, no tag, network error, rate limit, no SHA (covers TC-012)
- [x] T007 [US1] Implement `apps/web/scripts/build.ts`: resolve the version, set `NEXT_PUBLIC_APP_VERSION`, run `next build`, never fail on lookup errors; change the `build` script in `apps/web/package.json` to run it
- [x] T008 [US1] Expose `NEXT_PUBLIC_APP_VERSION` in the `env` block of `apps/web/next.config.ts`
- [x] T009 [P] [US1] Create the minimal footer `apps/web/src/components/shell/Footer.tsx` (shows the version, `dev` when empty; add a `footer` rule in `apps/web/src/components/shell/shell.module.css` using existing variables) and render it in `apps/web/src/app/layout.tsx`
- [x] T010 [US1] Create `.github/workflows/release.yml` per the contract: triggers, `contents: write`, concurrency group `release` without cancel, checkout with full tags, run the CLI, skip-if-already-tagged on push, annotated tag push, Release on `main` only (`--verify-tag --generate-notes`, `--latest` for stable), redeploy hook step per research R6 with warning when the secret is absent

## Phase 4: User Story 2 - Two quick merges (P1)

**Goal**: runs are serialized and idempotent.
**Independent test**: review of the workflow; unit tests of T003.

- [x] T011 [US2] Verify in `.github/workflows/release.yml` that the concurrency group is `release` with `cancel-in-progress: false` and that a re-run on a commit that already has the right kind of tag creates no second tag but still creates a missing Release (TC-005, TC-017)

## Phase 5: User Story 3 - Sprint-end bump (P2)

**Goal**: manual `workflow_dispatch` with `bump`.
**Independent test**: run the workflow by hand after merge.

- [x] T012 [US3] Add the `workflow_dispatch` trigger with the `bump` choice input (default patch) to `.github/workflows/release.yml` and pass it to the CLI; manual runs always create a new tag; on `dev` the input is ignored (research R2) (TC-006, TC-015)

## Phase 6: User Story 4 - Errors traceable to a build (P2)

**Goal**: Sentry `release` equals the build version.
**Independent test**: Vitest.

- [x] T013 [US4] Add a `release` option to `monitoringOptions()` in `apps/web/src/lib/monitoring.ts`, defaulting to the direct reference `process.env.NEXT_PUBLIC_APP_VERSION` (empty becomes `undefined`)
- [x] T014 [P] [US4] Unit test in `apps/web/tests/release/monitoring-release.test.ts` that `monitoringOptions()` carries the version as `release`, and omits it when empty (covers TC-008)

## Phase 7: User Story 5 - Backfill (P2)

**Goal**: a reviewable dry-run list of historical tags; nothing is pushed.
**Independent test**: quickstart step 5.

- [x] T015 [US5] Create `scripts/backfill-version-tags.sh` containing the 36 stable and 19 pre-release `tag commit` pairs from the Jira ticket; by default it only prints the `git tag -a` and `git push origin` commands, and it checks that every commit exists and the counts are 36 and 19 (TC-009). It must not create or push tags

## Phase 8: Polish

- [x] T016 Document the process in `CLAUDE.md` (numbering rules, workflow, manual bump, build lookup, redeploy hooks and the secret names, backfill dry run, the footer)
- [x] T017 Run `npm run lint`, `npm run typecheck` and `npm test` from the repository root and fix what they report

## Manual steps (not done by this run)

- Owner: create the two Vercel deploy hooks and store them as repository secrets `VERCEL_DEPLOY_HOOK_PROD` and `VERCEL_DEPLOY_HOOK_DEV`.
- Owner: review the dry-run list, then push the 55 historical tags (and optionally their Releases). The first automatic release (`v0.2.15`) needs `v0.2.14` to exist.

## Dependencies

- T002 before T003, T004. T005 before T006, T007. T007 before T008 is not required (independent files), but T001 precedes T007.
- T009 needs T008 only for a visible version; it works with the placeholder.
- T010 needs T004. T011 and T012 edit the same file as T010, so they follow it.
- T013 before T014. T015 independent. T016 and T017 last.

## Parallel examples

- T003, T006, T009, T014 and T015 touch different files and can run together once their inputs exist.

## Implementation strategy

MVP is Phase 2 and User Story 1 (T002 to T010), which delivers the tags, the footer and the release workflow; add the remaining stories in priority order.
