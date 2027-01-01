# SCRUM-168: Explore and card page within the time limit - Test Cases

- **Source:** specs/SCRUM-168-explore-card-query-timeouts/spec.md
- **Generated:** 2027-01-01
- **Total:** 10 test cases (P1: 3, P2: 5, P3: 2)
- **Labels:** automation: 4, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Text search returns the same cards in the same order | P1 | User Story 1, scenario 1 | automation, regression |
| TC-002 | The card page shows prices and chart as before | P1 | User Story 2, scenario 2 | automation, regression |
| TC-003 | Visitors and collectors keep the same rights | P1 | FR-006 | none |
| TC-004 | Case, accents, curly apostrophes, % and _ match as before | P2 | User Story 1, scenario 2 | automation, regression |
| TC-005 | An imported or renamed card is searchable by its new name | P2 | User Story 1, scenario 3 / FR-002 | none |
| TC-006 | A text search takes at most half the database time | P2 | SC-001 | none |
| TC-007 | One printing's history is read with at least 90% fewer pages | P2 | SC-002 / FR-004 | none |
| TC-008 | Applying the change keeps catalog pages readable | P2 | FR-007 | none |
| TC-009 | A recent price is still shown before housekeeping runs | P3 | Edge case 1 | none |
| TC-010 | Cards without number or price and empty searches behave as before | P3 | Edge case 2 | automation |

## Test cases

### TC-001: Text search returns the same cards in the same order

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** search results are visible in the browser; core flow
- **Regression folder:** regression/explore
- **Source:** User Story 1, scenario 1
- **Objective:** Verify: text search returns the same cards in the same order.
- **Preconditions:** The full or seeded catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Explore and search a card name | a known card name | The same cards, in the same order, as before the change |

**Expected Result (overall):** The same cards, in the same order, as before the change.

### TC-002: The card page shows prices and chart as before

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** visible values on the card page; core flow
- **Regression folder:** regression/card-detail
- **Source:** User Story 2, scenario 2
- **Objective:** Verify: the card page shows prices and chart as before.
- **Preconditions:** A card with saved price history

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | a priced card | Prices, change, dates and chart match the values before the change |

**Expected Result (overall):** Prices, change, dates and chart match the values before the change.

### TC-003: Visitors and collectors keep the same rights

- **Priority:** P1
- **Labels:** none
- **Label reason:** database permissions, checked by pgTAP
- **Source:** FR-006
- **Objective:** Verify: visitors and collectors keep the same rights.
- **Preconditions:** Migrated database

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the database access tests | N/A | They read catalog and prices and write neither |

**Expected Result (overall):** They read catalog and prices and write neither.

### TC-004: Case, accents, curly apostrophes, % and _ match as before

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** visible search results; matching rules can break with other changes
- **Regression folder:** regression/explore
- **Source:** User Story 1, scenario 2
- **Objective:** Verify: case, accents, curly apostrophes, % and _ match as before.
- **Preconditions:** Cards with accented names and apostrophes

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search each text | POKEMON, Farfetch'd, %, _ | Accents and case are ignored; % and _ are plain text |

**Expected Result (overall):** Accents and case are ignored; % and _ are plain text.

### TC-005: An imported or renamed card is searchable by its new name

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs a database write, checked by pgTAP
- **Source:** User Story 1, scenario 3 / FR-002
- **Objective:** Verify: an imported or renamed card is searchable by its new name.
- **Preconditions:** A card exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Rename the card as the import does, then search the new name | a new name | The card is found by the new name |

**Expected Result (overall):** The card is found by the new name.

### TC-006: A text search takes at most half the database time

- **Priority:** P2
- **Labels:** none
- **Label reason:** a database timing, not a browser check
- **Source:** SC-001
- **Objective:** Verify: a text search takes at most half the database time.
- **Preconditions:** Local full catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Time the search query before and after | char | After is at most half of before |

**Expected Result (overall):** After is at most half of before.

### TC-007: One printing's history is read with at least 90% fewer pages

- **Priority:** P2
- **Labels:** none
- **Label reason:** reads a database query plan
- **Source:** SC-002 / FR-004
- **Objective:** Verify: one printing's history is read with at least 90% fewer pages.
- **Preconditions:** Local full price history, vacuumed

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Explain the history read of one printing before and after | a printing with hundreds of days | At least 90% fewer pages touched |

**Expected Result (overall):** At least 90% fewer pages touched.

### TC-008: Applying the change keeps catalog pages readable

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs a migration run
- **Source:** FR-007
- **Objective:** Verify: applying the change keeps catalog pages readable.
- **Preconditions:** Database with data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Apply the migrations | N/A | Catalog tables are not locked while the price history is reorganised |

**Expected Result (overall):** Catalog tables are not locked while the price history is reorganised.

### TC-009: A recent price is still shown before housekeeping runs

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs database state control
- **Source:** Edge case 1
- **Objective:** Verify: a recent price is still shown before housekeeping runs.
- **Preconditions:** A price just written

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The new price is shown |

**Expected Result (overall):** The new price is shown.

### TC-010: Cards without number or price and empty searches behave as before

- **Priority:** P3
- **Labels:** automation
- **Label reason:** visible in the browser
- **Source:** Edge case 2
- **Objective:** Verify: cards without number or price and empty searches behave as before.
- **Preconditions:** Seeded catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for a text with no match, then open a card without a price | zzzz | No cards found is shown; the card shows no amount |

**Expected Result (overall):** No cards found is shown; the card shows no amount.

---

## Not covered or unclear

- SC-003 (existing tests pass) is the CI run, not a manual case.
- SC-004 (no cancelled query in the host log) can only be checked by the owner on the host.
- Several requests at once (edge case 3): the spec makes no promise for any load.
