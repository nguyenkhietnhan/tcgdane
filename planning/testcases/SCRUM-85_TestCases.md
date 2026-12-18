# SCRUM-85: Fix the prerender error on the portfolio page - Test Cases

- **Source:** specs/SCRUM-85-portfolio-prerender-date-now/spec.md
- **Generated:** 2026-12-18
- **Total:** 7 test cases (P1: 3, P2: 2, P3: 2)
- **Labels:** automation: 2, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Signed-in collector sees their portfolios after sign-in | P1 | AC-1 | automation |
| TC-002 | No prerender error is logged after sign-in opens the portfolio page | P1 | AC-1 | none |
| TC-003 | Signed-out visitor sees the sign-in prompt, with no error logged | P1 | AC-2 | automation |
| TC-004 | Authentication service failure shows the error state | P2 | AC-3 | none |
| TC-005 | Failed portfolio read shows the error state with a retry | P2 | AC-4 | none |
| TC-006 | Missing authentication configuration shows the sign-in prompt | P3 | Edge case 1 | none |
| TC-007 | Reset-password page logs no prerender error and looks the same | P3 | Edge case 2 | none |

## Test cases

### TC-001: Signed-in collector sees their portfolios after sign-in

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: sign-in and the portfolio list are visible in the browser; regression: withheld, the existing `regression/portfolio` specs already open this list.
- **Source:** AC-1 (their portfolios are shown)
- **Objective:** The portfolio page still shows the collector's portfolios.
- **Preconditions:** A verified account with its portfolio "Main".

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in | account email and password | `/portfolio` opens |
| 2 | Read the page | N/A | The portfolio "Main" is listed; the sign-in prompt is not shown |

**Expected Result (overall):** A signed-in collector sees their portfolios.

---

### TC-002: No prerender error is logged after sign-in opens the portfolio page

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks the server log, not the browser; regression: not labelled for the same reason.
- **Source:** AC-1 and SC-001 (no `Date.now()` prerender error for `/portfolio`)
- **Objective:** The reported error is gone.
- **Preconditions:** The development server running with a local database, its log visible; a verified account.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in | account email and password | `/portfolio` opens |
| 2 | Read the server log | N/A | No "unstable value `Date.now()` while prerendering" error for `/portfolio` |

**Expected Result (overall):** Signing in logs no such error.

---

### TC-003: Signed-out visitor sees the sign-in prompt, with no error logged

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: the sign-in prompt is visible in the browser (the log check stays manual); regression: withheld, the guest prompt is already covered by SCRUM-30 tests.
- **Source:** AC-2
- **Objective:** The signed-out state is unchanged.
- **Preconditions:** No signed-in session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | `/portfolio` | The sign-in prompt is shown |
| 2 | Read the server log (manual only) | N/A | No `Date.now()` prerender error |

**Expected Result (overall):** A visitor gets the sign-in prompt and nothing is logged.

---

### TC-004: Authentication service failure shows the error state

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs the authentication service to be broken; regression: not labelled.
- **Source:** AC-3
- **Objective:** A service failure is not shown as signed out.
- **Preconditions:** A signed-in session; the authentication service failing.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | `/portfolio` | The error state is shown, not the sign-in prompt |

**Expected Result (overall):** An authentication failure shows the error state.

---

### TC-005: Failed portfolio read shows the error state with a retry

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs the database read to fail; regression: not labelled.
- **Source:** AC-4
- **Objective:** A failed read does not look like an empty list.
- **Preconditions:** A signed-in collector; portfolio reads failing.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | `/portfolio` | The error state with a retry is shown, not an empty list |

**Expected Result (overall):** The failure is visible and can be retried.

---

### TC-006: Missing authentication configuration shows the sign-in prompt

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs the app restarted without configuration; regression: not labelled.
- **Source:** Edge case: no authentication configuration or service unreachable while reading the session
- **Objective:** The fallback is unchanged.
- **Preconditions:** The app running without authentication configuration.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | `/portfolio` | The sign-in prompt is shown |

**Expected Result (overall):** The page still shows the sign-in prompt.

---

### TC-007: Reset-password page logs no prerender error and looks the same

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks the server log; regression: not labelled.
- **Source:** Edge case: reset-password page
- **Objective:** The second page that reads the user has no such error.
- **Preconditions:** The development server running with its log visible.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the reset-password page | `/reset-password` | The page shows as before |
| 2 | Read the server log | N/A | No `Date.now()` prerender error |

**Expected Result (overall):** No error and no visible change.

---

## Not covered or unclear

- Edge case 3 (the session read's holding back must not be swallowed by the page's failure handling) is internal behaviour; a unit test covers it.
- FR-004 (loading state): unchanged, not a listed acceptance criterion.
