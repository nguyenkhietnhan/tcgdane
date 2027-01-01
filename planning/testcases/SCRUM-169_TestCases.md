# SCRUM-169: Chart starts at the set's release - Test Cases

- **Source:** specs/SCRUM-169-pre-release-prices/spec.md
- **Generated:** 2027-01-02
- **Total:** 5 test cases (P1: 2, P2: 2, P3: 1)
- **Labels:** automation: 4, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | All starts at the release date | P1 | AC-1 | automation, regression |
| TC-002 | Lowest and highest ignore pre-release prices | P1 | AC-2 | automation |
| TC-003 | No release date keeps the full history | P2 | AC-3 | automation |
| TC-004 | Price unchanged at release counts from release day | P2 | Edge case | automation |
| TC-005 | Stored prices are untouched | P3 | FR-004 | none |

## Test cases

### TC-001: All starts at the release date

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: the summary text shows the dates; regression: the main rule.
- **Regression folder:** regression/card-detail
- **Source:** AC-1
- **Objective:** No day before release is shown.
- **Preconditions:** A card of a released set with a price dated before the release.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and pick All | N/A | The summary's first date is the release date |

**Expected Result (overall):** The history starts at release.

### TC-002: Lowest and highest ignore pre-release prices

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: visible text; regression: covered by TC-001 and Vitest.
- **Source:** AC-2
- **Objective:** The summary uses shown days only.
- **Preconditions:** A pre-release price higher than every later one.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and pick All | 49.99 before release, 2.28 after | Highest is not $49.99 |

**Expected Result (overall):** Pre-release prices are not quoted.

### TC-003: No release date keeps the full history

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: unchanged behaviour, covered by Vitest.
- **Source:** AC-3
- **Objective:** Unchanged without a date.
- **Preconditions:** A card of a set without a release date.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick All | N/A | The first date is the first saved price |

**Expected Result (overall):** Full history.

### TC-004: Price unchanged at release counts from release day

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: covered by Vitest.
- **Source:** Edge case
- **Objective:** A stable card keeps its chart.
- **Preconditions:** Only one price, saved before release.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick All | N/A | The summary starts on the release date with that price |

**Expected Result (overall):** The chart is not empty.

### TC-005: Stored prices are untouched

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks database rows; regression: same.
- **Source:** FR-004
- **Objective:** Nothing is deleted.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check the card's price rows after viewing the page | N/A | Same rows as before |

**Expected Result (overall):** No change to data.

---

## Not covered or unclear

- Dashboard value history is out of scope (analysis report, risk 3).
