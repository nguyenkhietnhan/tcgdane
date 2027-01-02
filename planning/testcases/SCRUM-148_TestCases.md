# SCRUM-148: Rebuild one variant's price history - Test Cases

- **Source:** specs/SCRUM-148-rebuild-variant-history/spec.md
- **Generated:** 2026-12-26
- **Total:** 8 test cases (P1: 4, P2: 2, P3: 2)
- **Labels:** automation: 0, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Rebuild replaces the wrong product's history | P1 | Story 1 scenario 1, FR-002, FR-005 | regression |
| TC-002 | Other variants are unchanged | P1 | Story 1 scenario 2, FR-004 | regression |
| TC-003 | A failed day changes nothing | P1 | Story 1 scenario 3, FR-003, FR-007 | regression |
| TC-004 | Only the data jobs can rewrite history | P1 | FR-009 | none |
| TC-005 | Corrected product with no price on any day | P2 | Story 1 scenario 4, FR-005 | none |
| TC-006 | Unknown variant or no product ID is refused | P2 | FR-008 | none |
| TC-007 | Bad option value or combination | P3 | Edge case: usage error | none |
| TC-008 | Missing days and price-run days | P3 | Edge case: day without archive, FR-006 | none |

## Test cases

### TC-001: Rebuild replaces the wrong product's history

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, a command line step and database rows; regression: yes, it is the main flow
- **Regression folder:** regression/prices
- **Source:** Story 1 scenario 1
- **Objective:** The rebuilt history holds only the corrected product's prices.
- **Preconditions:** A variant holds history from a wrong product ID, the ID is corrected, the daily archives are held.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rebuild for the variant | `npm run backfill:prices -- --variant=<id>` | Exit status 0, a summary is printed |
| 2 | Read the variant's price points | N/A | One point for each day the corrected product's price changed, none of the old product's |
| 3 | Read the variant's last-checked day | N/A | The last day with a price |

**Expected Result (overall):** The variant's history matches the corrected product.

### TC-002: Other variants are unchanged

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, data loss rule
- **Regression folder:** regression/prices
- **Source:** Story 1 scenario 2
- **Objective:** A rebuild touches one variant only.
- **Preconditions:** A second variant and another source hold price points.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Rebuild the first variant | N/A | Exit status 0 |
| 2 | Read the other points | N/A | Same as before |

**Expected Result (overall):** No other history changes.

### TC-003: A failed day changes nothing

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs a broken archive; regression: yes, data loss rule
- **Regression folder:** regression/prices
- **Source:** Story 1 scenario 3
- **Objective:** A partial read never shortens a history.
- **Preconditions:** One archive cannot be read.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rebuild | N/A | Non-zero exit status, the failed day is named |
| 2 | Read the variant's history | N/A | Unchanged |

**Expected Result (overall):** Nothing is removed or written.

### TC-004: Only the data jobs can rewrite history

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, database access rule; regression: no, covered by pgTAP on every database run
- **Source:** FR-009
- **Objective:** Visitors and collectors cannot rewrite history.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Call the rebuild as a visitor | N/A | Refused |
| 2 | Call the rebuild as a collector | N/A | Refused |

**Expected Result (overall):** Only the data jobs' role can call it.

### TC-005: Corrected product with no price on any day

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, command line; regression: no, rare case
- **Source:** Story 1 scenario 4
- **Objective:** A variant whose product has no price keeps no wrong history.
- **Preconditions:** The corrected product appears in no archive.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rebuild | N/A | Exit status 0, says no price was found |
| 2 | Read the variant's history | N/A | No points and no last-checked day from the source |

**Expected Result (overall):** The history is empty.

### TC-006: Unknown variant or no product ID is refused

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, command line; regression: no, input check
- **Source:** FR-008
- **Objective:** A mistake changes nothing and downloads nothing.
- **Preconditions:** A variant without a product ID exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Rebuild an unknown variant | `--variant=999999999` | Error, non-zero exit, no download |
| 2 | Rebuild the variant without a product ID | N/A | Error, non-zero exit, no download |

**Expected Result (overall):** Both are refused.

### TC-007: Bad option value or combination

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, command line; regression: no, usage message
- **Source:** Edge case: usage error
- **Objective:** Wrong arguments are a usage error.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run with a bad id | `--variant=abc` | Usage message, exit status 2 |
| 2 | Run with both options | `--variant=1 --to=2026-01-01` | Usage message, exit status 2 |

**Expected Result (overall):** Nothing runs.

### TC-008: Missing days and price-run days

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, database rows; regression: no, edge case
- **Source:** Edge case: a day the source has no archive for; FR-006
- **Objective:** A day without an archive is skipped and recorded run days stay as they are.
- **Preconditions:** One day in the range has no archive at the source.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rebuild | N/A | Exit status 0 |
| 2 | Read the recorded price-run days | N/A | Same as before |

**Expected Result (overall):** The gap does not fail the run.

---

## Not covered or unclear

- SC-003 (no hand-written statement) and FR-010 (documentation) are checked by reading `apps/web/CLAUDE.md`, not by a test case.
- A price saved after the last archived day being restored by the next daily run is existing daily-job behaviour, not run here.
