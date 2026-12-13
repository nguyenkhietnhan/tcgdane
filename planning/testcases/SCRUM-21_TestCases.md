# SCRUM-21: C-01 Pokemon catalog import - Test Cases

- **Source:** specs/SCRUM-21-pokemon-catalog-import/spec.md (https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-21)
- **Generated:** 2026-12-13
- **Total:** 19 test cases (P1: 5, P2: 8, P3: 6)
- **Labels:** automation: 0, regression: 10

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Full import stores every set and card with set, number, rarity and image | P1 | US1-AC1 | regression |
| TC-002 | A card with three finishes gets three variant records | P1 | US2-AC1 | regression |
| TC-003 | Second run on unchanged source adds nothing and changes nothing | P1 | US3-AC1 | regression |
| TC-004 | A new set in the source is added on the next run, and only it | P1 | US3-AC2 | regression |
| TC-005 | A run that stopped halfway is completed by the next run without duplicates | P1 | US3-AC4 | regression |
| TC-006 | A card without an image is stored with an empty image address | P2 | US1-AC2 | none |
| TC-007 | A card without rarity is stored with an empty rarity | P2 | US1-AC3 | none |
| TC-008 | Run output shows counts added, updated and skipped | P2 | US1-AC4 | none |
| TC-009 | A TCGplayer product ID found in only one of the two source places is kept | P2 | US2-AC2 | regression |
| TC-010 | A card with no TCGplayer product ID is stored with an empty product ID | P2 | US2-AC3 | regression |
| TC-011 | A changed rarity in the source is updated on the next run | P2 | US3-AC3 | regression |
| TC-012 | Source unreachable or failing mid-run: failure reported, no half-written card | P2 | Edge case: source unreachable or error mid-run | regression |
| TC-013 | A single failing card is skipped and listed; the rest continue | P2 | Edge case: a single failing card | none |
| TC-014 | Digital-only (Pokémon TCG Pocket) sets are skipped | P3 | Edge case: digital-only sets | none |
| TC-015 | Sealed products are not imported | P3 | Edge case: sealed products | none |
| TC-016 | Only English cards are imported | P3 | Edge case: English only | none |
| TC-017 | Sets with weak identifier coverage import with the identifiers they have | P3 | Edge case: weak identifier coverage | none |
| TC-018 | A set's TCGplayer group ID stays empty | P3 | Edge case: group ID not available | none |
| TC-019 | Two cards in one set with the same number stay separate | P3 | Edge case: shared number | regression |

## Test cases

### TC-001: Full import stores every set and card with set, number, rarity and image

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: main flow of the feature.
- **Regression folder:** regression/catalog
- **Source:** US1-AC1
- **Objective:** Verify the first import fills an empty catalog from the source.
- **Preconditions:** Empty catalog (no sets, cards or variants); the import source is reachable.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import script | N/A | The run finishes and prints a summary |
| 2 | Compare the stored sets with the source's physical sets | Source set list | Every physical set is stored |
| 3 | Pick three cards from different sets and compare them with the source | 3 cards | Each card has its set, number, rarity and image address matching the source |

**Expected Result (overall):** Every physical set and each of its cards is stored with set, number, rarity and image.

---

### TC-002: A card with three finishes gets three variant records

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: variants are the base for prices, holdings and watches.
- **Regression folder:** regression/catalog
- **Source:** US2-AC1
- **Objective:** Verify each finish is a separate variant.
- **Preconditions:** Source has a card with Normal, Holofoil and Reverse Holofoil finishes; empty catalog.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | List the variants of that card | The card | Three variant records exist: Normal, Holofoil, Reverse Holofoil |
| 3 | Check the identifiers of each variant | N/A | Each carries the source card ID |

**Expected Result (overall):** Three separate variant records exist for the card, each with the source's identifiers.

---

### TC-003: Second run on unchanged source adds nothing and changes nothing

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: idempotency is the core promise and a later change could break it.
- **Regression folder:** regression/catalog
- **Source:** US3-AC1
- **Objective:** Verify idempotency.
- **Preconditions:** Catalog already loaded by a completed import; source unchanged.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Record row counts of sets, cards and variants and a content snapshot | N/A | N/A |
| 2 | Run the import again | N/A | The run finishes; the summary shows nothing added or changed |
| 3 | Compare counts and snapshot with the record | N/A | Counts and content are identical |

**Expected Result (overall):** No rows are added and no content changes.

---

### TC-004: A new set in the source is added on the next run, and only it

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: re-running for new sets is how the catalog is kept current.
- **Regression folder:** regression/catalog
- **Source:** US3-AC2
- **Objective:** Verify the import can be re-run for new sets.
- **Preconditions:** Catalog loaded; the source then gains one new set with cards.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Check the new set, its cards and their variants | New set | They are stored |
| 3 | Compare all other rows with the earlier snapshot | N/A | No other rows changed |

**Expected Result (overall):** Only the new set and its cards and variants are added.

---

### TC-005: A run that stopped halfway is completed by the next run without duplicates

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: a repeatable interrupted run is a data-integrity rule.
- **Regression folder:** regression/catalog
- **Source:** US3-AC4
- **Objective:** Verify an interrupted run can be repeated.
- **Preconditions:** Empty catalog; a way to stop the run partway (for example stop the script after some sets).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start the import and stop it before it ends | N/A | The run does not finish; some sets are stored |
| 2 | Run the import again | N/A | The run finishes |
| 3 | Compare the catalog with one made by a single uninterrupted run | N/A | Same content, no duplicate sets, cards or variants |

**Expected Result (overall):** The catalog is complete and has no duplicates.

---

### TC-006: A card without an image is stored with an empty image address

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: minor missing-data handling, not a stable high-risk path.
- **Source:** US1-AC2
- **Objective:** Verify a missing image does not stop the import.
- **Preconditions:** Source has a card with no image.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run does not fail on that card |
| 2 | Read the stored card | The card | The card exists and its image address is empty |

**Expected Result (overall):** The card is stored with an empty image address; later screens (C-02 to C-04) are expected to show a placeholder.

---

### TC-007: A card without rarity is stored with an empty rarity

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: minor missing-data handling.
- **Source:** US1-AC3
- **Objective:** Verify a missing rarity does not stop the import.
- **Preconditions:** Source has a card with no rarity.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run does not fail on that card |
| 2 | Read the stored card | The card | The card exists and its rarity is empty |

**Expected Result (overall):** The card is stored with an empty rarity.

---

### TC-008: Run output shows counts added, updated and skipped

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: the spec does not fix the output wording or layout.
- **Source:** US1-AC4
- **Objective:** Verify the run summary.
- **Preconditions:** A loaded catalog and a source with one new set and one changed card.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import and read the output | N/A | The output shows counts of sets, cards and variants added, updated and skipped |
| 2 | Compare the counts with the real changes | N/A | Counts match what changed |

**Expected Result (overall):** The owner can see what the run did from its output.

---

### TC-009: A TCGplayer product ID found in only one of the two source places is kept

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: a review found a variant taking another finish's product ID, so this is a known weak spot.
- **Regression folder:** regression/catalog
- **Source:** US2-AC2
- **Objective:** Verify both sources of the product ID are read.
- **Preconditions:** Two source cards: one with the ID only in its variant details, one with the ID only in its pricing data.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Read the variants of both cards | The two cards | Both variants have the TCGplayer product ID |

**Expected Result (overall):** The variant gets the ID wherever the source offers it.

---

### TC-010: A card with no TCGplayer product ID is stored with an empty product ID

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: a review found a re-run overwriting a stored ID with null, so this is a known weak spot.
- **Regression folder:** regression/catalog
- **Source:** US2-AC3
- **Objective:** Verify a missing product ID does not stop the import.
- **Preconditions:** Source has a card with no TCGplayer product ID anywhere.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run does not fail on that card |
| 2 | Read the card's variants | The card | Variants exist with an empty product ID |

**Expected Result (overall):** Variants are stored with an empty product ID.

---

### TC-011: A changed rarity in the source is updated on the next run

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: updating changed data is part of the re-run promise.
- **Regression folder:** regression/catalog
- **Source:** US3-AC3
- **Objective:** Verify changed data is updated.
- **Preconditions:** Catalog loaded; the source then changes one card's rarity.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes; the summary shows one update |
| 2 | Read the card | The card | It shows the new rarity |

**Expected Result (overall):** The stored card shows the new rarity.

---

### TC-012: Source unreachable or failing mid-run: failure reported, no half-written card

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: protects against half-written data.
- **Regression folder:** regression/catalog
- **Source:** Edge case: source unreachable or error mid-run
- **Objective:** Verify failure handling.
- **Preconditions:** Catalog loaded or empty; a way to make the source fail partway (for example block the network during a run).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start the import and make the source fail partway | N/A | The run reports the failure |
| 2 | Check the exit status | N/A | The run ends with a failure status |
| 3 | Check cards stored so far | N/A | Each stored card is whole (card and all its variants); none is half-written |

**Expected Result (overall):** The failure is reported, the status shows failure, and no card is half-written.

---

### TC-013: A single failing card is skipped and listed; the rest continue

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: the half-written-card rule is covered by TC-012.
- **Source:** Edge case: a single failing card
- **Objective:** Verify one bad card does not stop the run.
- **Preconditions:** Source where one card's request fails and others work.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run continues past the failing card |
| 2 | Read the output | N/A | The failing card is listed; the status shows failure |
| 3 | Check the other cards | N/A | They are stored |

**Expected Result (overall):** Only the failing card is missing, and it is listed.

---

### TC-014: Digital-only (Pokémon TCG Pocket) sets are skipped

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: edge case, not a main path.
- **Source:** Edge case: digital-only sets
- **Objective:** Verify digital sets are not imported.
- **Preconditions:** Source lists at least one Pocket set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Look for the Pocket set in the catalog | Pocket set | It is not stored |

**Expected Result (overall):** No digital-only set is in the catalog.

---

### TC-015: Sealed products are not imported

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: edge case.
- **Source:** Edge case: sealed products
- **Objective:** Verify only cards are imported.
- **Preconditions:** Source (or a test fixture) includes a sealed product.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Look for the sealed product among the stored products | Sealed product | It is not stored |

**Expected Result (overall):** Only cards are stored.

---

### TC-016: Only English cards are imported

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: edge case.
- **Source:** Edge case: English only
- **Objective:** Verify other languages are not imported.
- **Preconditions:** Source has cards in more than one language.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Check the language of every stored variant | N/A | All are English |

**Expected Result (overall):** No non-English card or variant is stored.

---

### TC-017: Sets with weak identifier coverage import with the identifiers they have

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: edge case.
- **Source:** Edge case: weak identifier coverage
- **Objective:** Verify promo sets such as dpp, bwp, xyp do not fail.
- **Preconditions:** Source includes a promo set where many cards lack a TCGplayer product ID.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes without failing on that set |
| 2 | Check the set's cards | N/A | Cards are stored with whatever identifiers exist |

**Expected Result (overall):** The set imports with partial identifiers.

---

### TC-018: A set's TCGplayer group ID stays empty

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression withheld: edge case.
- **Source:** Edge case: group ID not available
- **Objective:** Verify the import does not invent a group ID.
- **Preconditions:** Any import run.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | Read the stored sets | N/A | Their TCGplayer group ID is empty |

**Expected Result (overall):** No set has a TCGplayer group ID after this import.

---

### TC-019: Two cards in one set with the same number stay separate

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation withheld: runs the import script and checks the database, no browser steps. regression: merging them would lose a card.
- **Regression folder:** regression/catalog
- **Source:** Edge case: shared number
- **Objective:** Verify cards are not merged by number.
- **Preconditions:** Source set where two cards share a number.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the import | N/A | The run finishes |
| 2 | List the set's cards with that number | The number | Both cards exist as separate cards |

**Expected Result (overall):** Both cards are stored separately.

---

## Not covered or unclear

- Functional requirements FR-013 (paced, identified server-side calls) and FR-014 (write only with the server-only privilege) are not scenarios or edge cases in the spec; they are checked by code review and automated tests.
- The clarified rule that a card with no listed finishes gets one "Normal" variant (FR-015) is in the spec's Clarifications, not in its scenarios, so it has no manual case here.
- Success criteria SC-001 to SC-005 repeat the scenarios above and are covered by TC-001 to TC-005.
- TC-005 and TC-012 need a way to stop or break the run; the spec does not say how a tester does this.
- "Every physical set" (TC-001) depends on the source's own list; the spec gives no count.
