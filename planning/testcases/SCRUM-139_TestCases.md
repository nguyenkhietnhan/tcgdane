# SCRUM-139: Sets list and set page with logos and eras - Test Cases

- **Source:** specs/SCRUM-139-sets-logos-eras/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 2, P2: 1, P3: 2)
- **Labels:** automation: 4, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sets are grouped by era, newest first | P1 | US1-1, FR-002, FR-003 | automation, regression |
| TC-002 | A set page shows the header and card tiles | P1 | US1-2, FR-004 | automation, regression |
| TC-003 | The import keeps the era | P2 | FR-001 | none |
| TC-004 | A set with missing details | P3 | Edge case: no logo, era or date | automation |
| TC-005 | Empty set and bad page | P3 | Edge case: empty set, bad page | automation, regression |

## Test cases

### TC-001: Sets are grouped by era, newest first

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/sets
- **Source:** US1-1, FR-002, FR-003
- **Objective:** Sets are grouped by era, newest first.
- **Preconditions:** Sets of two eras

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Sets | N/A | Each era has a heading; its sets show logo, name, code, card count and date, newest first |

**Expected Result (overall):** Each era has a heading; its sets show logo, name, code, card count and date, newest first

---

### TC-002: A set page shows the header and card tiles

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/sets
- **Source:** US1-2, FR-004
- **Objective:** A set page shows the header and card tiles.
- **Preconditions:** A set with priced cards

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set | N/A | Logo, era, name, code and date show above tiles with price, change and add, in number order |

**Expected Result (overall):** Logo, era, name, code and date show above tiles with price, change and add, in number order

---

### TC-003: The import keeps the era

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** FR-001
- **Objective:** The import keeps the era.
- **Preconditions:** A stored set with an era

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the set again without a series name | N/A | The stored era stays |

**Expected Result (overall):** The stored era stays

---

### TC-004: A set with missing details

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: browser steps with a visible result; regression: one-off or cosmetic check
- **Source:** Edge case: no logo, era or date
- **Objective:** A set with missing details.
- **Preconditions:** A set without logo, era and date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Sets | N/A | It is listed under "Other" with its name in the logo's place and no date |

**Expected Result (overall):** It is listed under "Other" with its name in the logo's place and no date

---

### TC-005: Empty set and bad page

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/sets
- **Source:** Edge case: empty set, bad page
- **Objective:** Empty set and bad page.
- **Preconditions:** An empty set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open it, then open /sets?page=999 | N/A | "This set has no cards yet." and then "Page not found" |

**Expected Result (overall):** "This set has no cards yet." and then "Page not found"

---

## Not covered or unclear

- None
