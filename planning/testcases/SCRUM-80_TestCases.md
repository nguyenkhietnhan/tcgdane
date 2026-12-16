# SCRUM-80: Product ID of the plain printing only - Test Cases

- **Source:** specs/SCRUM-80-finish-product-id-printing/spec.md
- **Generated:** 2026-12-17
- **Total:** 14 test cases (P1: 5, P2: 4, P3: 5)
- **Labels:** automation: 0, regression: 12

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The plain printing wins over a stamped entry listed first | P1 | US1-1 | regression |
| TC-002 | A finish with only other printings gets no ID | P1 | US1-2; Edge case: never borrows | regression |
| TC-003 | Old-set price names give the ID | P1 | US1-4 | regression |
| TC-004 | A stored wrong ID is removed by importing again | P1 | US2-1 | regression |
| TC-005 | A stored ID that is not another printing's is kept | P1 | US2-3 | regression |
| TC-006 | Two plain entries with different products give no ID | P2 | US1-3 | regression |
| TC-007 | 1st Edition and W Promo are mapped as before | P2 | US1-5 | regression |
| TC-008 | The right ID replaces a stored wrong one | P2 | US2-2 | regression |
| TC-009 | Importing the same data twice changes nothing | P2 | US2-4 | regression |
| TC-010 | A foil pattern: cosmos is plain, Poké Ball and Master Ball are not | P3 | Edge case: foil patterns | regression |
| TC-011 | A finish without its own entry takes the agreed plain ID | P3 | Edge case: finish with no entry of its own | regression |
| TC-012 | An ID shared with the plain printing is never removed | P3 | Edge case: shared product ID | regression |
| TC-013 | A card with no detailed entries is mapped as before | P3 | Edge case: no detailed entries | none |
| TC-014 | Prices already saved are not removed | P3 | Edge case: saved prices | none |

## Test cases

### TC-001: The plain printing wins over a stamped entry listed first

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US1-1
- **Objective:** The variant holds the plain printing's product ID.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card to list the Normal finish as a stamped entry first and a plain entry second, with no source price | stamped ID 111, plain ID 222 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read the Normal variant | N/A | Product ID is 222 |

**Expected Result (overall):** The variant holds the plain printing's product ID.

### TC-002: A finish with only other printings gets no ID

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US1-2; Edge case: never borrows
- **Objective:** The variant gets no product ID.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with a Holofoil finish whose only entry with a product is stamped, a plain Normal entry, and no Holofoil source price | stamped Holofoil ID 111, Normal ID 222 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read the Holofoil variant | N/A | No product ID; it does not take 222 |

**Expected Result (overall):** The variant gets no product ID.

### TC-003: Old-set price names give the ID

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US1-4
- **Objective:** The old-set price names give each finish its product ID.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with prices under unlimited and unlimited holofoil, and only stamped entries carrying the same IDs | Normal ID 111, Holofoil ID 222 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read both variants | N/A | Normal has 111, Holofoil has 222 |

**Expected Result (overall):** The old-set price names give each finish its product ID.

### TC-004: A stored wrong ID is removed by importing again

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US2-1
- **Objective:** The other printing's ID is gone.
- **Preconditions:** A variant stored with a stamped printing's product ID

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source so it yields no ID for the finish and still lists the stamped entry | stored ID 111 | N/A |
| 2 | Import the card again | N/A | The card is reported as updated |
| 3 | Read the variant | N/A | No product ID |

**Expected Result (overall):** The other printing's ID is gone.

### TC-005: A stored ID that is not another printing's is kept

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US2-3
- **Objective:** No correct ID is lost because a run finds none.
- **Preconditions:** A variant stored with product ID 999, which no entry of the source card carries

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source so it yields no ID for the finish | N/A | N/A |
| 2 | Import the card again | N/A | The import succeeds |
| 3 | Read the variant | N/A | Product ID is still 999 |

**Expected Result (overall):** No correct ID is lost because a run finds none.

### TC-006: Two plain entries with different products give no ID

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US1-3
- **Objective:** An ambiguous finish gets no ID.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with two plain entries for one finish and no source price for it | IDs 111 and 222 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read the variant | N/A | No product ID |

**Expected Result (overall):** An ambiguous finish gets no ID.

### TC-007: 1st Edition and W Promo are mapped as before

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US1-5
- **Objective:** The change does not alter these two finishes.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with a 1st-edition stamped entry and a w-promo stamped entry | IDs 111 and 111 for both | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read both variants | N/A | Each has product ID 111 |

**Expected Result (overall):** The change does not alter these two finishes.

### TC-008: The right ID replaces a stored wrong one

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US2-2
- **Objective:** The stored ID is corrected.
- **Preconditions:** A variant stored with a stamped printing's product ID

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source to name the plain printing | stored 111, plain 222 | N/A |
| 2 | Import the card again | N/A | The import succeeds |
| 3 | Read the variant | N/A | Product ID is 222 |

**Expected Result (overall):** The stored ID is corrected.

### TC-009: Importing the same data twice changes nothing

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** US2-4
- **Objective:** A second import is a no-op.
- **Preconditions:** A card imported once after this change

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the same card again | unchanged source data | The card is reported as unchanged |
| 2 | Read its variants | N/A | Same product IDs as before |

**Expected Result (overall):** A second import is a no-op.

### TC-010: A foil pattern: cosmos is plain, Poké Ball and Master Ball are not

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** Edge case: foil patterns
- **Objective:** Only the ball patterns count as other printings.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set one card with a single Holofoil entry with cosmos foil and another whose Reverse Holofoil has a plain, a Poké Ball and a Master Ball entry, with no source prices | cosmos 111; plain 222, pokeball 333, masterball 444 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read the variants | N/A | Holofoil has 111, Reverse Holofoil has 222 |

**Expected Result (overall):** Only the ball patterns count as other printings.

### TC-011: A finish without its own entry takes the agreed plain ID

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** Edge case: finish with no entry of its own
- **Objective:** The behaviour for one product with several finishes is unchanged.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with Normal and Holofoil finishes and plain entries only of another finish that name one product | reverse entry ID 111 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read both variants | N/A | Both have 111 |

**Expected Result (overall):** The behaviour for one product with several finishes is unchanged.

### TC-012: An ID shared with the plain printing is never removed

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: a wrong product ID shows a wrong price and later mapping changes could bring it back.
- **Regression folder:** regression/catalog
- **Source:** Edge case: shared product ID
- **Objective:** A shared ID is not treated as another printing's.
- **Preconditions:** A variant stored with product ID 111, which both a stamped and a plain entry of the source card carry

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source so it yields no ID for the finish | two plain entries with different IDs, one of them 111 | N/A |
| 2 | Import the card again | N/A | The import succeeds |
| 3 | Read the variant | N/A | Product ID is still 111 |

**Expected Result (overall):** A shared ID is not treated as another printing's.

### TC-013: A card with no detailed entries is mapped as before

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: no, a one-off edge that other work is unlikely to break.
- **Source:** Edge case: no detailed entries
- **Objective:** Cards without detail are unaffected.
- **Preconditions:** A stand-in catalog source and an empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source card with finishes and source prices but no detailed entries | price ID 111 | N/A |
| 2 | Import the set | N/A | The import succeeds |
| 3 | Read the variant | N/A | Product ID is 111 |

**Expected Result (overall):** Cards without detail are unaffected.

### TC-014: Prices already saved are not removed

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, it runs the import and reads database rows, not a browser; regression: no, a one-off edge that other work is unlikely to break.
- **Source:** Edge case: saved prices
- **Objective:** Removing an ID deletes no price.
- **Preconditions:** A variant with a wrong product ID and a saved price

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Import the card again so the ID is removed | N/A | The ID is removed |
| 2 | Read the variant's prices | N/A | The saved price is still there |

**Expected Result (overall):** Removing an ID deletes no price.

---

## Not covered or unclear

- FR-008 and SC-003 (correcting the hosted catalog): an owner step on the hosted database, not a test case.
- SC-001 and SC-002 are checked once against live source data, not as repeatable cases.
