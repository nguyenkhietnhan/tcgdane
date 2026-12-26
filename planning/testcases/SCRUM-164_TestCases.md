# SCRUM-164: Privacy policy names what is kept in the browser - Test Cases

- **Source:** specs/SCRUM-164-privacy-browser-storage/spec.md
- **Generated:** 2026-12-26
- **Total:** 3 test cases (P1: 1, P2: 1, P3: 1)
- **Labels:** automation: 3, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The privacy policy names what is kept in the browser | P1 | US1-1, FR-002, FR-003 | automation, regression |
| TC-002 | The privacy and terms pages show their own dates | P2 | US1-2, US1-3, FR-005 | automation |
| TC-003 | The currency choice is described once | P3 | Edge case, FR-001 | automation |

## Test cases

### TC-001: The privacy policy names what is kept in the browser

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: a public legal statement that other edits could break.
- **Regression folder:** regression/legal
- **Source:** US1-1, FR-002, FR-003
- **Objective:** Verify the policy names each stored item and its purpose.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the privacy page | /privacy | The page loads |
| 2 | Read "Sign-in session" | N/A | It mentions the Google sign-in cookie |
| 3 | Read the items after it | N/A | Currency choice, Return page and Recent searches, in that order, with the approved wording |

**Expected Result (overall):** Each stored item is named with its purpose.

### TC-002: The privacy and terms pages show their own dates

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: no, the dates change with each approval.
- **Source:** US1-2, US1-3, FR-005
- **Objective:** Verify each page shows its date.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the privacy page | /privacy | Last updated: 26 December 2026 |
| 2 | Open the terms page | /terms | Last updated: 26 December 2026 |

**Expected Result (overall):** Both pages show the approved date.

### TC-003: The currency choice is described once

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: no, a wording detail.
- **Source:** Edge case, FR-001
- **Objective:** Verify "Your collection" no longer mentions the currency.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the privacy page and read "Your collection" | /privacy | It ends at "watched cards you enter." |

**Expected Result (overall):** The currency is described only under "Currency choice".

---

## Not covered or unclear

- Cookies an analytics vendor or Cloudflare may add at deploy (spec, Assumptions): outside this ticket.
