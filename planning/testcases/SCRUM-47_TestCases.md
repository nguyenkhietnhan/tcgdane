# SCRUM-47: Restructure the repository into apps/web and npm workspaces - Test Cases

- **Source:** specs/SCRUM-47-restructure-apps-web-workspaces/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-47)
- **Generated:** 2026-12-12
- **Total:** 17 test cases (P1: 6, P2: 5, P3: 6)

## Summary

| ID | Title | Priority | Source |
|---|---|---|---|
| TC-001 | Root commands work from a clean checkout | P1 | US1 scenario 1 |
| TC-002 | App pages behave as before the move | P1 | US1 scenario 2 |
| TC-003 | Database commands work from the root | P1 | US1 scenario 4 |
| TC-004 | CI jobs `checks` and `database` pass under unchanged names | P1 | US2 scenario 1 |
| TC-005 | ESLint hook blocks a deliberate lint error under `apps/web` | P1 | US2 scenario 2 |
| TC-006 | Tests that read files outside the app find them | P1 | US2 scenario 3 |
| TC-007 | File history is kept for moved files | P2 | US1 scenario 3 |
| TC-008 | No current doc refers to old paths | P2 | US3 scenario 1 |
| TC-009 | Root CLAUDE.md is general and points to the app's CLAUDE.md | P2 | US3 scenario 2 |
| TC-010 | PR preview builds with Root Directory `apps/web` | P2 | US4 scenario 1 |
| TC-011 | `main` deploys after the merge | P2 | US4 scenario 2 |
| TC-012 | `.env.local` copy step is documented, no fallback code | P3 | Edge case: local `.env.local` |
| TC-013 | Generated files are not moved and regenerate | P3 | Edge case: generated files |
| TC-014 | No Next.js workspace-root warning left unhandled | P3 | Edge case: workspace root |
| TC-015 | Lockfile regenerated without version changes | P3 | Edge case: lockfile |
| TC-016 | Preview fails before the hosting setting changes, passes after | P3 | Edge case: preview before setting |
| TC-017 | `specs/` history keeps its old paths | P3 | Edge case: docs in `specs/` |

## Test cases

### TC-001: Root commands work from a clean checkout

- **Priority:** P1 (the whole workflow depends on it)
- **Source:** User Story 1, scenario 1 (clean checkout, run commands from the root, all pass)
- **Objective:** Verify every command in CLAUDE.md works from the root after the move.
- **Preconditions:** Clean checkout of branch `tickets/SCRUM-47`; Node.js 24.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm ci` at the root | N/A | Install succeeds |
| 2 | Run `npm run lint` | N/A | Passes |
| 3 | Run `npm run typecheck` | N/A | Passes |
| 4 | Run `npm test` | N/A | All tests pass |
| 5 | Run `npm run build` | N/A | Build succeeds |

**Expected Result (overall):** All commands succeed from the root with the names used before the move.

---

### TC-002: App pages behave as before the move

- **Priority:** P1
- **Source:** User Story 1, scenario 2 (open `/` and `/sign-up`)
- **Objective:** Verify app behaviour is unchanged.
- **Preconditions:** Dependencies installed; `.env.local` available to the app.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm run dev` at the root | N/A | Dev server starts |
| 2 | Open `/` | N/A | Home page shows as before |
| 3 | Open `/sign-up` | N/A | Sign-up form shows as before |

**Expected Result (overall):** Both pages behave exactly as before the move.

---

### TC-003: Database commands work from the root

- **Priority:** P1
- **Source:** User Story 1, scenario 4; FR-004
- **Objective:** Verify the database commands still work from the root.
- **Preconditions:** Docker running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npx supabase db start` at the root | N/A | Empty database with all migrations starts |
| 2 | Run `npx supabase test db` | N/A | pgTAP tests pass |

**Expected Result (overall):** Database commands work unchanged from the root.

---

### TC-004: CI jobs `checks` and `database` pass under unchanged names

- **Priority:** P1
- **Source:** User Story 2, scenario 1; FR-007
- **Objective:** Verify CI is green and job names are unchanged.
- **Preconditions:** Pull request open from `tickets/SCRUM-47`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `gh pr checks <PR>` | N/A | Jobs named `checks` and `database` are listed |
| 2 | Wait for completion | N/A | Both pass |

**Expected Result (overall):** Both jobs pass and no job was renamed.

---

### TC-005: ESLint hook blocks a deliberate lint error under `apps/web`

- **Priority:** P1 (silent loss of linting is the named risk)
- **Source:** User Story 2, scenario 2; FR-005
- **Objective:** Verify the hook still lints files under `apps/web`.
- **Preconditions:** Claude Code session in the repository with the hook configured.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Have Claude write a file under `apps/web/src` containing a deliberate lint error | e.g. an unused variable or a rule violation ESLint reports as an error | Hook blocks and shows the ESLint output |
| 2 | Fix the error and write again | N/A | Hook passes |
| 3 | Remove the test file | N/A | N/A |

**Expected Result (overall):** A lint error under `apps/web` is blocked.

---

### TC-006: Tests that read files outside the app find them

- **Priority:** P1
- **Source:** User Story 2, scenario 3; FR-006
- **Objective:** Verify tests such as `backlog-sync.test.ts` find `planning/` files.
- **Preconditions:** Dependencies installed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm test -- tests/backlog-sync.test.ts` at the root | N/A | The test finds the planning files and passes |
| 2 | Run `npm test` | N/A | All tests pass |

**Expected Result (overall):** No test fails on a missing file.

---

### TC-007: File history is kept for moved files

- **Priority:** P2
- **Source:** User Story 1, scenario 3; FR-001
- **Objective:** Verify the move kept history.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `git log --follow --oneline -- apps/web/src/lib/nav.ts` | A moved file | Commits from before the move are listed |
| 2 | Repeat for a file in `apps/web/tests` | N/A | Earlier commits are listed |

**Expected Result (overall):** History before the move is shown for moved files.

---

### TC-008: No current doc refers to old paths

- **Priority:** P2
- **Source:** User Story 3, scenario 1; FR-009
- **Objective:** Verify docs have no old root paths.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search `CLAUDE.md`, `README.md`, `planning/` and `.specify` templates for old root paths | `src/`, `tests/`, root `.env.example`, root config names | No matches in current docs (excluding `specs/`) |

**Expected Result (overall):** Zero matches for old paths in current docs.

---

### TC-009: Root CLAUDE.md is general and points to the app's CLAUDE.md

- **Priority:** P2
- **Source:** User Story 3, scenario 2; FR-010
- **Objective:** Verify the doc split.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the root `CLAUDE.md` | N/A | Holds general rules and a folder map, and points to `apps/web/CLAUDE.md` |
| 2 | Read `apps/web/CLAUDE.md` | N/A | Holds the app-specific rules |
| 3 | Read root `AGENTS.md` | N/A | Short file with a pointer to the app's Next.js guide |

**Expected Result (overall):** Rules are split as described.

---

### TC-010: PR preview builds with Root Directory `apps/web`

- **Priority:** P2 (manual, owner)
- **Source:** User Story 4, scenario 1; FR-008
- **Objective:** Verify the preview deploys after the setting change.
- **Preconditions:** Owner set Root Directory to `apps/web` with source files outside the root directory included.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Re-run the preview deployment | N/A | Build starts |
| 2 | Run `scripts/check-preview.sh <PR>` | N/A | Preview reports success |

**Expected Result (overall):** The preview builds.

---

### TC-011: `main` deploys after the merge

- **Priority:** P2 (manual, after merge)
- **Source:** User Story 4, scenario 2
- **Objective:** Verify production deploy works.
- **Preconditions:** PR merged; Root Directory is `apps/web`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check the `main` deployment in Vercel | N/A | Deployment succeeds |

**Expected Result (overall):** `main` deploys.

---

### TC-012: `.env.local` copy step is documented, no fallback code

- **Priority:** P3
- **Source:** Edge case: local `.env.local`; Clarifications
- **Objective:** Verify the copy step is documented.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read README and `apps/web/CLAUDE.md` | N/A | They say to copy `.env.local` into `apps/web/` |
| 2 | Check `apps/web/.env.example` exists | N/A | It exists; no root `.env.local` loading code was added |

**Expected Result (overall):** Copy step documented; no fallback.

---

### TC-013: Generated files are not moved and regenerate

- **Priority:** P3
- **Source:** Edge case: generated files
- **Objective:** Verify `.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo` are not tracked at the new location.
- **Preconditions:** After `npm run build`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `git status --porcelain` | N/A | Generated files do not appear as changes |
| 2 | Check the old root locations | N/A | No stale copies remain |

**Expected Result (overall):** Generated files regenerate at `apps/web` and stay ignored.

---

### TC-014: No unhandled Next.js workspace-root warning

- **Priority:** P3
- **Source:** Edge case: Next.js workspace root
- **Objective:** Verify build output has no workspace-root warning.
- **Preconditions:** Dependencies installed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm run build` and read the output | N/A | No warning about the wrong workspace root (or the setting was added and the warning is gone) |

**Expected Result (overall):** No workspace-root warning.

---

### TC-015: Lockfile regenerated without version changes

- **Priority:** P3
- **Source:** Edge case: lockfile
- **Objective:** Verify no dependency version changed.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compare `package-lock.json` with `main` | N/A | Only structure for workspaces differs |
| 2 | Compare resolved versions of dependencies | N/A | Identical to `main` |

**Expected Result (overall):** No dependency version changes.

---

### TC-016: Preview fails before the hosting setting changes, passes after

- **Priority:** P3
- **Source:** Edge case: preview before the setting (accepted in Clarifications)
- **Objective:** Verify the accepted behaviour.
- **Preconditions:** Root Directory not yet changed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check the preview before the change | N/A | May fail; `checks` and `database` stay green |
| 2 | Owner sets Root Directory; re-run the preview | N/A | Preview passes |

**Expected Result (overall):** CI is green independently; the preview passes after the setting.

---

### TC-017: `specs/` history keeps its old paths

- **Priority:** P3
- **Source:** Edge case: docs in `specs/`
- **Objective:** Verify historical docs were not edited.
- **Preconditions:** Branch checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `git diff main --stat -- specs/` | N/A | Only the new `specs/SCRUM-47-*` folder changed |

**Expected Result (overall):** Older spec documents are unchanged.

---

## Not covered or unclear

- Success criteria SC-001 to SC-006 repeat the scenarios above and are covered by TC-001 to TC-011.
- "Same tests and results as before the move" (SC-005) has no stated test count; TC-001 step 4 only checks that all tests pass.
