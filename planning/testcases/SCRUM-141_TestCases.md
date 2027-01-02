# SCRUM-141: Collections and holdings tables - Test Cases

- **Source:** specs/SCRUM-141-collections-holdings/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 2, P2: 1, P3: 1)
- **Labels:** automation: 4, regression: 4

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The collections table shows figures and manages collections | P1 | US1-1, FR-001 | automation, regression |
| TC-002 | Holdings can be edited and removed from the table | P1 | US1-2, FR-002 | automation, regression |
| TC-003 | The chart and figures follow the currency | P2 | US1-3, FR-003 | automation, regression |
| TC-004 | A missing price shows a dash | P3 | Edge case: no price, FR-004 | automation, regression |

## Test cases

### TC-001: The collections table shows figures and manages collections

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1-1, FR-001
- **Objective:** The collections table shows figures and manages collections.
- **Preconditions:** Two collections with holdings

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Portfolio | N/A | Each row shows items, value and profit/loss; "Main" has no Delete |

**Expected Result (overall):** Each row shows items, value and profit/loss; "Main" has no Delete

---

### TC-002: Holdings can be edited and removed from the table

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1-2, FR-002
- **Objective:** Holdings can be edited and removed from the table.
- **Preconditions:** A collection with a holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Edit, then remove the holding | Quantity 3 | The row shows the new quantity, then is gone |

**Expected Result (overall):** The row shows the new quantity, then is gone

---

### TC-003: The chart and figures follow the currency

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1-3, FR-003
- **Objective:** The chart and figures follow the currency.
- **Preconditions:** Holdings and a rate

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Switch to VND | N/A | Chart and table figures show in VND |

**Expected Result (overall):** Chart and table figures show in VND

---

### TC-004: A missing price shows a dash

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/portfolio
- **Source:** Edge case: no price, FR-004
- **Objective:** A missing price shows a dash.
- **Preconditions:** An unpriced holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the pages | N/A | A dash shows and a note says it is left out of profit/loss |

**Expected Result (overall):** A dash shows and a note says it is left out of profit/loss

---

## Not covered or unclear

- None
