# SCRUM-172: Database connection after a redeploy - Test Cases

- **Source:** specs/SCRUM-172-connect-retry/spec.md
- **Generated:** 2027-01-02
- **Total:** 2 test cases (P1: 1, P2: 1, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | One failed connection does not fail the page | P1 | AC-1 | none |
| TC-002 | Two failures are reported | P2 | AC-2 | none |

## Test cases

### TC-001: One failed connection does not fail the page

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a browser cannot break the database connection; regression: covered by Vitest.
- **Source:** AC-1
- **Objective:** The request survives one failed attempt.
- **Preconditions:** The first connection attempt times out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | Data shows |

**Expected Result (overall):** No error.

### TC-002: Two failures are reported

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a broken database; regression: covered by Vitest.
- **Source:** AC-2
- **Objective:** A real outage still surfaces.
- **Preconditions:** The database cannot be reached.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The error page shows and the error is reported |

**Expected Result (overall):** Errors are not hidden.

---

## Not covered or unclear

- The cause of the original timeout is unknown.
