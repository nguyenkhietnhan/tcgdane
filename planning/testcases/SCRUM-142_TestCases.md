# SCRUM-142: Account pages in the new design - Test Cases

- **Source:** specs/SCRUM-142-account-pages-style/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 0, P2: 3, P3: 1)
- **Labels:** automation: 2, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The account pages use the new design | P2 | US1-1, FR-001 | none |
| TC-002 | The pages fit a 360px screen | P2 | US1-2, FR-002 | automation, regression |
| TC-003 | No Google button without a client id | P2 | US1-3, FR-003 | automation, regression |
| TC-004 | Errors and dark mode | P3 | Edge case: errors and dark mode | none |

## Test cases

### TC-001: The account pages use the new design

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** US1-1, FR-001
- **Objective:** The account pages use the new design.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the four pages | N/A | Each shows a plain panel in the product's style |

**Expected Result (overall):** Each shows a plain panel in the product's style

---

### TC-002: The pages fit a 360px screen

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/auth
- **Source:** US1-2, FR-002
- **Objective:** The pages fit a 360px screen.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open each page at 360px | N/A | No sideways scrolling |

**Expected Result (overall):** No sideways scrolling

---

### TC-003: No Google button without a client id

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/auth
- **Source:** US1-3, FR-003
- **Objective:** No Google button without a client id.
- **Preconditions:** No client id set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open sign-in and sign-up | N/A | No "Continue with Google" button |

**Expected Result (overall):** No "Continue with Google" button

---

### TC-004: Errors and dark mode

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** Edge case: errors and dark mode
- **Objective:** Errors and dark mode.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit an empty form in dark mode | N/A | Errors are readable and marked |

**Expected Result (overall):** Errors are readable and marked

---

## Not covered or unclear

- None
