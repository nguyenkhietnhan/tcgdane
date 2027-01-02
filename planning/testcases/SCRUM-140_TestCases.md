# SCRUM-140: Home page - Test Cases

- **Source:** specs/SCRUM-140-home-page/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 2, P2: 1, P3: 2)
- **Labels:** automation: 4, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A guest sees Home without totals | P1 | US1-1, FR-001, FR-002 | automation, regression |
| TC-002 | A collector sees total value and profit/loss | P1 | US1-3, FR-003 | automation, regression |
| TC-003 | Search and chips open Explore | P2 | US1-2, FR-001 | automation, regression |
| TC-004 | An empty collection shows no figures | P3 | Edge case: empty collection | automation |
| TC-005 | No rate and account notices | P3 | Edge case: no VND rate, FR-004 | none |

## Test cases

### TC-001: A guest sees Home without totals

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/home
- **Source:** US1-1, FR-001, FR-002
- **Objective:** A guest sees Home without totals.
- **Preconditions:** Priced cards

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home | N/A | Greeting, search box, chips and recommended cards show; no totals |

**Expected Result (overall):** Greeting, search box, chips and recommended cards show; no totals

---

### TC-002: A collector sees total value and profit/loss

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/home
- **Source:** US1-3, FR-003
- **Objective:** A collector sees total value and profit/loss.
- **Preconditions:** A signed-in collector with a holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home | N/A | Total value and profit/loss show in the chosen currency |

**Expected Result (overall):** Total value and profit/loss show in the chosen currency

---

### TC-003: Search and chips open Explore

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/home
- **Source:** US1-2, FR-001
- **Objective:** Search and chips open Explore.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit a name, then pick a chip | Pikachu | Explore opens with that name each time |

**Expected Result (overall):** Explore opens with that name each time

---

### TC-004: An empty collection shows no figures

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: browser steps with a visible result; regression: one-off or cosmetic check
- **Source:** Edge case: empty collection
- **Objective:** An empty collection shows no figures.
- **Preconditions:** A new collector

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home | N/A | A hint to add a card shows, with no figures |

**Expected Result (overall):** A hint to add a card shows, with no figures

---

### TC-005: No rate and account notices

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** Edge case: no VND rate, FR-004
- **Objective:** No rate and account notices.
- **Preconditions:** No usable rate

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home in VND | N/A | VND values are said to be unavailable |

**Expected Result (overall):** VND values are said to be unavailable

---

## Not covered or unclear

- None
