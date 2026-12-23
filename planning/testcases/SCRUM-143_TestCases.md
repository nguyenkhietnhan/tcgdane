# SCRUM-143: Analytics events - Test Cases

- **Source:** specs/SCRUM-143-analytics-events/spec.md
- **Generated:** 2026-12-23
- **Total:** 3 test cases (P1: 1, P2: 1, P3: 1)
- **Labels:** automation: 2, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Events carry no personal data | P1 | US1-2, FR-002 | automation, regression |
| TC-002 | The actions are handed to the vendor | P2 | US1-1, FR-001, FR-003 | automation |
| TC-003 | Nothing breaks without a vendor | P3 | Edge case: no vendor | none |

## Test cases

### TC-001: Events carry no personal data

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/analytics
- **Source:** US1-2, FR-002
- **Objective:** Events carry no personal data.
- **Preconditions:** A test function as the vendor

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for an email address and open a collection | me@example.com | No event holds the text or the collection id |

**Expected Result (overall):** No event holds the text or the collection id

---

### TC-002: The actions are handed to the vendor

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: browser steps with a visible result; regression: one-off or cosmetic check
- **Source:** US1-1, FR-001, FR-003
- **Objective:** The actions are handed to the vendor.
- **Preconditions:** A test function as the vendor

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a page, search, add, sign up | N/A | One event for each |

**Expected Result (overall):** One event for each

---

### TC-003: Nothing breaks without a vendor

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** Edge case: no vendor
- **Objective:** Nothing breaks without a vendor.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Use the app | N/A | No error |

**Expected Result (overall):** No error

---

## Not covered or unclear

- None
