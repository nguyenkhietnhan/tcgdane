# SCRUM-125: Collections on the app's own database - Test Cases

- **Source:** specs/SCRUM-125-db-collections/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 3, P2: 1, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Add, change and remove a holding | P1 | US1 | none |
| TC-002 | Create, rename and delete a portfolio | P1 | US2 | none |
| TC-003 | Collectors are separated | P1 | US4, FR-001 | none |
| TC-004 | Currency follows the account | P2 | US3 | none |

## Test cases

### TC-001: Add, change and remove a holding

- **Priority:** P1
- **Labels:** none
- **Label reason:** QA is skipped for this run; the browser suite is rewritten in SCRUM-131
- **Source:** US1
- **Objective:** Holdings are saved and totalled.
- **Preconditions:** verified account, imported set with prices

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a card from its page | quantity 2, cost 5 USD | Confirmation |
| 2 | Add the same again | same values | One holding with quantity 4 |
| 3 | Change the quantity, then remove | 3 | New value, then gone |

**Expected Result (overall):** The portfolio and dashboard match each step.

### TC-002: Create, rename and delete a portfolio

- **Priority:** P1
- **Labels:** none
- **Label reason:** as TC-001
- **Source:** US2
- **Objective:** Portfolios can be managed.
- **Preconditions:** verified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Portfolio | N/A | "Main" is listed |
| 2 | Create, rename, delete | any name | Each change shows |

**Expected Result (overall):** The list matches.

### TC-003: Collectors are separated

- **Priority:** P1
- **Labels:** none
- **Label reason:** database check
- **Source:** US4, FR-001
- **Objective:** No cross-account access.
- **Preconditions:** two verified accounts with data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the other account's portfolio address | its id | Not found |
| 2 | Try to change its holding | its ids | "gone", nothing changed |

**Expected Result (overall):** Nothing of the other account is seen or changed.

### TC-004: Currency follows the account

- **Priority:** P2
- **Labels:** none
- **Label reason:** as TC-001
- **Source:** US3
- **Objective:** The profile keeps the choice.
- **Preconditions:** verified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND, clear the currency cookie, reload | N/A | Still VND |

**Expected Result (overall):** The choice is stored on the account.

## Not covered or unclear

- None
