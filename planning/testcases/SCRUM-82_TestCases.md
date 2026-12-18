# SCRUM-82: Keep a product ID that came from the source's prices - Test Cases

- **Source:** specs/SCRUM-82-keep-price-key-product-id/spec.md
- **Generated:** 2026-12-18
- **Total:** 11 test cases (P1: 5, P2: 4, P3: 2)
- **Labels:** automation: 0, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | ID kept when the source has no price data | P1 | US1-AS1 | regression |
| TC-002 | ID kept when only other finishes have prices | P1 | US1-AS2 | regression |
| TC-003 | Import of unchanged data changes nothing | P1 | US1-AS3 | regression |
| TC-004 | Another printing's unmarked ID is removed | P1 | US2-AS1 | regression |
| TC-005 | A newly price-named ID replaces the old one | P1 | US2-AS2 | regression |
| TC-006 | Existing row is marked by an import with prices | P2 | US1-AS4 | regression |
| TC-007 | A plain entry's different ID replaces and unmarks | P2 | US2-AS3 | regression |
| TC-008 | The unmarked replacement is later removed | P2 | US2-AS4 | regression |
| TC-009 | The same ID from a plain entry stays price-named | P3 | Edge case 1 | none |
| TC-010 | A variant with no stored ID gets nothing | P3 | Edge case 2 | none |
| TC-011 | Existing rows start unmarked | P2 | Edge case 4 | none |

## Test cases

### TC-001: ID kept when the source has no price data

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, runs the import and reads database rows; regression: yes, this is the fixed defect.
- **Regression folder:** regression/catalog
- **Source:** US1-AS1
- **Objective:** A price-named ID survives a run with no price data.
- **Preconditions:** A stand-in card whose stamped entry is the only detailed entry naming ID 222 for Normal; a local database.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card with price data | Normal price names 222 | Normal variant holds 222 |
| 2 | Import the card again without price data | no pricing | Normal variant still holds 222 |

**Expected Result (overall):** The ID is kept.

### TC-002: ID kept when only other finishes have prices

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, part of the fixed defect.
- **Regression folder:** regression/catalog
- **Source:** US1-AS2
- **Objective:** A missing price for one finish does not clear its price-named ID.
- **Preconditions:** As TC-001, with Normal price-named 222.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card with a price for another finish only | holofoil price 333 | Normal variant still holds 222 |

**Expected Result (overall):** The ID is kept.

### TC-003: Import of unchanged data changes nothing

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, checks the import result and rows; regression: yes, stable import rule.
- **Regression folder:** regression/catalog
- **Source:** US1-AS3
- **Objective:** A repeated import is a no-op.
- **Preconditions:** As TC-001, imported once.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the same card data again | same as first run | The card is reported unchanged and the ID is 222 |

**Expected Result (overall):** Nothing changes.

### TC-004: Another printing's unmarked ID is removed

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, a wrong price must not return.
- **Regression folder:** regression/catalog
- **Source:** US2-AS1
- **Objective:** SCRUM-80 clearing still works.
- **Preconditions:** A variant stored with another printing's ID that prices never named.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card; the source yields no ID for the finish | price data for other finishes only | The variant has no product ID |

**Expected Result (overall):** The wrong ID is removed.

### TC-005: A newly price-named ID replaces the old one

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, correction must keep working.
- **Regression folder:** regression/catalog
- **Source:** US2-AS2
- **Objective:** Price data still corrects an ID.
- **Preconditions:** A variant with price-named ID 222.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card with a new price ID | Normal price names 444 | The variant holds 444 |

**Expected Result (overall):** The new ID replaces the old one.

### TC-006: Existing row is marked by an import with prices

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, protects stored data.
- **Regression folder:** regression/catalog
- **Source:** US1-AS4
- **Objective:** A row from before the change becomes protected.
- **Preconditions:** A variant with ID 222 stored before the change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card with prices | Normal price names 222 | The variant holds 222 |
| 2 | Import the card without prices | no pricing; only stamped entry names 222 | The variant still holds 222 |

**Expected Result (overall):** The ID is kept.

### TC-007: A plain entry's different ID replaces and unmarks

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, ID choice rule.
- **Regression folder:** regression/catalog
- **Source:** US2-AS3
- **Objective:** A plain entry's ID replaces a price-named one.
- **Preconditions:** A variant with price-named ID 222.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card without prices | plain Normal entry names 555 | The variant holds 555 and counts as not price-named |

**Expected Result (overall):** The new ID replaces the old one, unmarked.

### TC-008: The unmarked replacement is later removed

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, database rows; regression: yes, proves the mark was removed.
- **Regression folder:** regression/catalog
- **Source:** US2-AS4
- **Objective:** An unmarked ID that becomes another printing's is cleared.
- **Preconditions:** The variant after TC-007.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card without prices | only a stamped entry names 555 | The variant has no product ID |

**Expected Result (overall):** The ID is removed.

### TC-009: The same ID from a plain entry stays price-named

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, database rows; regression: no, minor edge case.
- **Source:** Edge case 1
- **Objective:** The mark is not lost when a detailed entry confirms the ID.
- **Preconditions:** A variant with price-named ID 222.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import without prices | plain Normal entry names 222 | The variant holds 222 |
| 2 | Import without prices | only a stamped entry names 222 | The variant still holds 222 |

**Expected Result (overall):** The ID is kept.

### TC-010: A variant with no stored ID gets nothing

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, database rows; regression: no, minor edge case.
- **Source:** Edge case 2
- **Objective:** Nothing is invented to keep.
- **Preconditions:** A variant with no product ID.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card without prices | only a stamped entry names 222 | The variant has no product ID |

**Expected Result (overall):** The variant stays without an ID.

### TC-011: Existing rows start unmarked

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, database rows; regression: no, one-off migration behaviour.
- **Source:** Edge case 4
- **Objective:** Rows from before the change behave as before until seen in prices.
- **Preconditions:** A variant with another printing's ID stored before the change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import without prices | only a stamped entry names the stored ID | The ID is removed |

**Expected Result (overall):** An unmarked ID is treated as before.

---

## Not covered or unclear

- Edge case 3 (a wrong ID the source itself published in its prices is kept when the price disappears, and a corrected price replaces it): covered by TC-001 and TC-005, which exercise the same behaviour; no separate case.
