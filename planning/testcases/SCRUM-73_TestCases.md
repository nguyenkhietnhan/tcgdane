# SCRUM-73: Clear the Vercel build warnings on dev - Test Cases

- **Source:** specs/SCRUM-73-clear-vercel-build-warnings/spec.md
- **Generated:** 2026-12-16
- **Total:** 6 test cases (P1: 2, P2: 3, P3: 1)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Build completes with no module-type warning | P1 | US1 AC-1 | none |
| TC-002 | Lint, typecheck and tests pass with the explicit module type | P1 | US1 AC-3, FR-003 | none |
| TC-003 | Scripts and release workflow run without the suppression flag | P2 | US1 AC-2, FR-002, FR-004 | none |
| TC-004 | New dev build log shows no Node version warning | P2 | US2 AC-1 | none |
| TC-005 | Vercel manual step is listed in the pull request | P2 | FR-005 | none |
| TC-006 | cache-dir warning is documented in the ticket | P3 | US3 AC-1, FR-006 | none |

## Test cases

### TC-001: Build completes with no module-type warning

- **Priority:** P1 (main flow of the ticket)
- **Labels:** none
- **Label reason:** automation: runs a command-line build, not a browser; regression: one-off check of a build log.
- **Source:** US1 AC-1 (web app declares its module type; `npm run build` completes with no module-type warning)
- **Objective:** Verify the build works and prints no `MODULE_TYPELESS_PACKAGE_JSON` warning.
- **Preconditions:** Branch checked out, dependencies installed (`npm ci`), Node 24.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `apps/web/package.json` | N/A | The module type is declared explicitly |
| 2 | Run `npm run build` from the repository root | N/A | The build finishes with exit code 0 |
| 3 | Search the output for the warning | `MODULE_TYPELESS_PACKAGE_JSON` | No match |

**Expected Result (overall):** The build succeeds and its output has no module-type warning.

---

### TC-002: Lint, typecheck and tests pass with the explicit module type

- **Priority:** P1 (a broken config or test would block CI)
- **Labels:** none
- **Label reason:** automation: command-line checks, not a browser; regression: CI already runs them on every change.
- **Source:** US1 AC-3, FR-003, Edge case: CommonJS-only features such as `__dirname`
- **Objective:** Verify config files and tests that used `__dirname` still load.
- **Preconditions:** As TC-001.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm run lint` | N/A | Exit code 0 |
| 2 | Run `npm run typecheck` | N/A | Exit code 0 |
| 3 | Run `npm test` | N/A | All tests pass, including `backlog-sync` and `catalog/map` tests |
| 4 | Check the pull request checks in CI | N/A | Lint, type check and tests are green |

**Expected Result (overall):** All checks pass locally and in CI.

---

### TC-003: Scripts and release workflow run without the suppression flag

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: runs scripts and a CI workflow, not a browser; regression: one-off check of a removed flag.
- **Source:** US1 AC-2, FR-002, FR-004, Edge case: release workflow runs `next-version.ts` outside `npm`
- **Objective:** Verify the flag is gone everywhere and the scripts still work.
- **Preconditions:** As TC-001.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search the repository for the flag | `disable-warning=MODULE_TYPELESS_PACKAGE_JSON` | No match in scripts, workflows or docs |
| 2 | Run `npm run import:catalog` with an invalid argument | N/A | The usage error appears as before, with no module-type warning |
| 3 | Run `next-version.ts` with `node` as the release workflow does | N/A | A tag is printed, with no module-type warning |
| 4 | Run `npm run time:search` or start it to the point it reports missing configuration | N/A | The script starts, with no module-type warning |

**Expected Result (overall):** Every script starts and behaves as before, with no flag and no warning.

---

### TC-004: New dev build log shows no Node version warning

- **Priority:** P2 (can only be done after merge and the owner's setting change)
- **Labels:** none
- **Label reason:** automation: reads the Vercel build log and needs the dashboard, not the web app; regression: one-off setting check.
- **Source:** US2 AC-1 (project Node.js Version is 24.x; new `dev` build log shows no Node version warning)
- **Objective:** Verify the Vercel Node version warning is gone.
- **Preconditions:** The pull request is merged into `dev`; the Vercel Node.js Version is 24.x.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Vercel Project Settings, Node.js Version | N/A | It shows 24.x |
| 2 | Open the build log of the new `dev` deployment | N/A | The build succeeded |
| 3 | Look for a Node version warning | N/A | None (it appeared 3 times before) |

**Expected Result (overall):** The build log has no Node version warning.

---

### TC-005: Vercel manual step is listed in the pull request

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks a GitHub page text, not the app; regression: one-off.
- **Source:** FR-005, Edge case: the Vercel setting cannot be verified before merge
- **Objective:** Verify the owner is told about the dashboard change.
- **Preconditions:** The pull request exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the pull request description | N/A | A "Manual steps" section is present |
| 2 | Read the section | N/A | It asks the owner to set Vercel Node.js Version to 24.x and to check the next dev build log |

**Expected Result (overall):** The manual step is visible to the owner.

---

### TC-006: cache-dir warning is documented in the ticket

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks Jira and the repository, not a browser; regression: one-off documentation.
- **Source:** US3 AC-1, FR-006
- **Objective:** Verify the decision about `npm warn Unknown env config "cache-dir"` is recorded.
- **Preconditions:** Repository checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search the repository for the setting | `cache-dir` | No setting found (apart from planning or spec text) |
| 2 | Open the SCRUM-73 Jira comments | N/A | A comment states the cause (assumed injected by the Vercel build environment), that it is not fixable here, and that it is left as is |

**Expected Result (overall):** Cause and decision are written in the ticket.

---

## Not covered or unclear

- "No module-type warning" for CI is covered by TC-001 and TC-002 locally; the Vercel log for the same warning is checked together with TC-004.
- The `cache-dir` cause is an assumption (not provable from the repository), as the spec's Assumptions say.
