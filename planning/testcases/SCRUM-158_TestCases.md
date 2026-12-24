# SCRUM-158: Vibe Host builds with Node 24 - Test Cases

- **Source:** specs/SCRUM-158-vibe-host-node-24/spec.md
- **Generated:** 2026-12-25
- **Total:** 5 test cases (P1: 2, P2: 2, P3: 1)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The redeployed build uses Node 24 | P1 | US1 scenario 1 | none |
| TC-002 | The redeployed site shows data | P1 | US1 scenario 2 | none |
| TC-003 | Matching version declarations pass | P2 | US2 scenario 1, FR-005 | none |
| TC-004 | A mismatched declaration fails and names the file | P2 | US2 scenario 2 | none |
| TC-005 | Both possible build folders have a version file | P3 | Edge case 2 | none |

## Test cases

### TC-001: The redeployed build uses Node 24

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: reads a host build log, not the app in a browser; regression: a one-off deploy check.
- **Source:** US1 scenario 1
- **Objective:** Check the host builds with Node 24.
- **Preconditions:** The change is in `dev`; the owner has a host website.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Redeploy the website | Branch `dev` | The deploy finishes |
| 2 | Read the build log | N/A | It shows Node 24 and no `EBADENGINE` warning |

**Expected Result (overall):** The host uses Node 24.

### TC-002: The redeployed site shows data

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs the deployed host, which the suite does not reach; regression: a one-off deploy check.
- **Source:** US1 scenario 2
- **Objective:** Check the site still works on the new version.
- **Preconditions:** TC-001's deploy is running with data in its database.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home | N/A | Data is shown |
| 2 | Open `/explore` | N/A | Data is shown |
| 3 | Open `/sets` | N/A | Data is shown |

**Expected Result (overall):** All three pages show data.

### TC-003: Matching version declarations pass

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command-line test run; regression: covered by the unit test run itself.
- **Source:** US2 scenario 1, FR-005
- **Objective:** Check the repository is consistent.
- **Preconditions:** A clean checkout on Node 24.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm ci`, lint, type check, tests and build | N/A | All pass |

**Expected Result (overall):** Nothing fails.

### TC-004: A mismatched declaration fails and names the file

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a command-line test run; regression: not a browser case.
- **Source:** US2 scenario 2
- **Objective:** Check drift is caught.
- **Preconditions:** A temporary local change, never committed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Change one declaration | `apps/web/.nvmrc` = `22` | N/A |
| 2 | Run the tests | N/A | A test fails and names that file |
| 3 | Undo the change | N/A | Tests pass |

**Expected Result (overall):** A wrong version cannot go unnoticed.

### TC-005: Both possible build folders have a version file

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: inspects repository files; regression: covered by the unit test.
- **Source:** Edge case 2, FR-001
- **Objective:** Check a root build and an app-only build both find the version.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `.nvmrc` at the root and in `apps/web` | N/A | Both name 24 |

**Expected Result (overall):** Either build folder declares Node 24.

---

## Not covered or unclear

- Edge case 1 (the host ignores the version file): it describes what to do next, not behaviour to test.
