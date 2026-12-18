# SCRUM-84: Reject implausible exchange rates before they are stored - Test Cases

- **Source:** specs/SCRUM-84-reject-implausible-exchange-rates/spec.md
- **Generated:** 2026-12-18
- **Total:** 10 test cases (P1: 2, P2: 5, P3: 3)
- **Labels:** automation: 0, regression: 6

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Rate inside the range is stored | P1 | US1-AS1 | regression |
| TC-002 | Out-of-range rate on every host is not stored | P1 | US1-AS3 | regression |
| TC-003 | Mirror rate is used when the first host is out of range | P2 | US2-AS1 | regression |
| TC-004 | Out of range plus a missing file is a failure | P2 | US2-AS2 | regression |
| TC-005 | Bounds are accepted | P2 | US1-AS2 | regression |
| TC-006 | Failure names the date and value | P2 | US3-AS1 | regression |
| TC-007 | Stored rates are left alone | P2 | Edge case 4 | none |
| TC-008 | A day that stays wrong fails again | P3 | Edge case 1 | none |
| TC-009 | Five failed days in a row stop the run | P3 | Edge case 2 | none |
| TC-010 | Mirror's reason is reported when it fails differently | P3 | Edge case 3 | none |

## Test cases

### TC-001: Rate inside the range is stored

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US1-AS1
- **Objective:** A normal rate is stored as before.
- **Preconditions:** A rate job with a stand-in source and store; no rate stored for the day.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | Source answers 26,000 | The rate 26,000 is stored for the day and no failure is reported |

**Expected Result (overall):** A rate inside the range is stored.

### TC-002: Out-of-range rate on every host is not stored

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US1-AS3
- **Objective:** A wrong rate never reaches the store and the run fails.
- **Preconditions:** As TC-001, with several days missing.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set every host to answer an out-of-range rate for one day and normal rates for the others | 1, 2.6, 19,999.99 and 35,000.01, one per run | N/A |
| 2 | Run the rate job | N/A | Nothing is stored for that day, the other days are stored and the run is reported as failed |

**Expected Result (overall):** No out-of-range value is stored and the run fails.

### TC-003: Mirror rate is used when the first host is out of range

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US2-AS1
- **Objective:** A fault on one host does not stop the day.
- **Preconditions:** First host and mirror are stand-ins.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | First host 1, mirror 26,000 | 26,000 is stored and the day is not a failure |

**Expected Result (overall):** The mirror's rate is stored without a failure.

### TC-004: Out of range plus a missing file is a failure

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US2-AS2
- **Objective:** The day is not treated as absent at the source.
- **Preconditions:** First host and mirror are stand-ins.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | One host 2.6, the other has no file | Nothing is stored for the day; it is counted as failed, not skipped |

**Expected Result (overall):** The day is a failure.

### TC-005: Bounds are accepted

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US1-AS2
- **Objective:** Both bounds are inside the range.
- **Preconditions:** As TC-001.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | 20,000 | The rate is stored |
| 2 | Run the rate job for another day | 35,000 | The rate is stored |

**Expected Result (overall):** 20,000 and 35,000 are stored.

### TC-006: Failure names the date and value

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: yes, guards stored money data (the currency feature).
- **Regression folder:** regression/currency
- **Source:** US3-AS1
- **Objective:** A refused value can be told from an outage.
- **Preconditions:** Both hosts are stand-ins.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | Both hosts answer 2.6 | The run is reported as failed |
| 2 | Read the reported failure | N/A | It names the date and the value 2.6 |

**Expected Result (overall):** The failure shows date and value.

### TC-007: Stored rates are left alone

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: no, a secondary edge of existing rules.
- **Source:** Edge case 4
- **Objective:** Rates already stored are not checked or changed.
- **Preconditions:** The store already holds an out-of-range rate for a day.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | N/A | That day is not asked and its stored rate is unchanged |

**Expected Result (overall):** Existing rates are untouched.

### TC-008: A day that stays wrong fails again

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: no, a secondary edge of existing rules.
- **Source:** Edge case 1
- **Objective:** A still-wrong day is asked again.
- **Preconditions:** A day already failed in an earlier run.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job again | Same out-of-range value | The day is asked again and the run fails |

**Expected Result (overall):** The run keeps failing until the source is fixed.

### TC-009: Five failed days in a row stop the run

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: no, a secondary edge of existing rules.
- **Source:** Edge case 2
- **Objective:** The existing stop rule applies, after newer days are saved.
- **Preconditions:** Newer days answer normally; five older days in a row are out of range.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | 2.6 for the five days | Newer days are stored and the run stops after the fifth failure, reported as failed |

**Expected Result (overall):** Newer rates are kept and the run stops.

### TC-010: Mirror's reason is reported when it fails differently

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, runs a scheduled job with stand-in hosts, not the browser; regression: no, a secondary edge of existing rules.
- **Source:** Edge case 3
- **Objective:** The reported reason is the last host's.
- **Preconditions:** Both hosts are stand-ins.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | First host 2.6, mirror answers a server error | The day fails with the mirror's reason |

**Expected Result (overall):** The mirror's reason is reported; the rejected value need not appear.

---

## Not covered or unclear

- A wrong value inside the range is accepted; the jump from the day before is not checked (spec, Assumptions: out of scope).
