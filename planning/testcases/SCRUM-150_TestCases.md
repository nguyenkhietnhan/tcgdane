# SCRUM-150: No "24h change" across unchecked days - Test Cases

- **Source:** specs/SCRUM-150-24h-change-unchecked-day/spec.md
- **Generated:** 2026-12-26
- **Total:** 4 test cases (P1: 2, P2: 1, P3: 1)
- **Labels:** automation: 0, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | No change after an unchecked day, on every surface | P1 | Scenario 1, FR-001, FR-002 | regression |
| TC-002 | Change against a checked previous day | P1 | Scenarios 2 and 3 | regression |
| TC-003 | Days before recording count as checked | P2 | Edge cases 1 and 2 | none |
| TC-004 | History that does not reach the previous day | P3 | Edge case 3 | none |

## Test cases

### TC-001: No change after an unchecked day, on every surface

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs seeded price history and run days; regression: yes, a money figure shown to visitors
- **Regression folder:** regression/prices
- **Source:** Scenario 1
- **Objective:** A long-term move is not shown as a one-day move.
- **Preconditions:** A card whose latest checked day follows an unchecked day, with an older saved price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The price shows, "24h change" is a dash |
| 2 | Find the card in a tile view, list view and search | card name | The price shows with no change |

**Expected Result (overall):** No surface shows a change.

### TC-002: Change against a checked previous day

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs seeded history; regression: yes, the normal case
- **Regression folder:** regression/prices
- **Source:** Scenarios 2 and 3
- **Objective:** A known previous day still gives a change.
- **Preconditions:** A card whose previous day is a recorded run, and one whose previous day has a saved price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card with an unchanged price | N/A | Change is zero |
| 2 | Open the card with a saved previous-day price | N/A | Change compares with that price |

**Expected Result (overall):** The change is as before this ticket.

### TC-003: Days before recording count as checked

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs seeded run days; regression: no, edge case
- **Source:** Edge cases 1 and 2
- **Objective:** The rule matches the chart where no run is recorded, and after a failed run.
- **Preconditions:** A previous day before the first recorded run; another after it without a record.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the first card | N/A | A change shows |
| 2 | Open the second card | N/A | A dash |

**Expected Result (overall):** As the chart judges the day.

### TC-004: History that does not reach the previous day

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, needs seeded history; regression: no, unchanged behaviour
- **Source:** Edge case 3
- **Objective:** A first price has no change.
- **Preconditions:** A card with one saved price on its checked day.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card | N/A | A dash |

**Expected Result (overall):** No change is shown.

---

## Not covered or unclear

- FR-003 (nothing else changes) is covered by the existing tests.
