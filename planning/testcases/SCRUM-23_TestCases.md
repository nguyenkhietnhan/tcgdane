# SCRUM-23: C-03 Sets browsing - Test Cases

- **Source:** specs/SCRUM-23-sets-browsing/spec.md (Jira https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-23)
- **Generated:** 2026-12-14
- **Total:** 19 test cases (P1: 5, P2: 13, P3: 1)
- **Labels:** automation: 17, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sets page lists sets newest release first | P1 | US1 scenario 1 (AC-1: Sets page lists sets by release date) | automation, regression |
| TC-002 | Set page lists the set's cards | P1 | US2 scenario 1 (AC-2: A set page lists its cards) | automation, regression |
| TC-003 | Set page shows 24 cards per page with page controls | P1 | US3 scenario 1 (AC-3: pagination works) | automation, regression |
| TC-004 | Sets page shows 24 sets per page with page controls | P1 | US3 scenario 6 (AC-3: pagination works) | automation, regression |
| TC-005 | Guest browses sets and cards with no sign-in prompt | P1 | US1 scenario 4 (guest browsing) | automation, regression |
| TC-006 | Sets with the same release date are ordered by name | P2 | US1 scenario 2 | automation |
| TC-007 | Set without a release date is listed last with no date shown | P2 | US1 scenario 3; Edge case: set with no release date | automation |
| TC-008 | Cards are in natural number order | P2 | US2 scenario 2 | automation, regression |
| TC-009 | Sealed products are not listed on a set page | P2 | US2 scenario 3 | automation |
| TC-010 | Page number is in the address and can be shared | P2 | US3 scenario 2 | automation |
| TC-011 | Last page has no next-page control | P2 | US3 scenario 3 | automation |
| TC-012 | Invalid or out-of-range page number shows not found | P2 | US3 scenario 4 | automation, regression |
| TC-013 | Unknown set code shows not found | P2 | US2 scenario 6 | automation, regression |
| TC-014 | Selecting a card opens its card page | P2 | US2 scenario 5; Edge case: card page may not exist yet | automation |
| TC-015 | Paging a set shows every card exactly once | P2 | US3 scenario 5 | automation |
| TC-016 | Set with no cards shows an empty state | P2 | US2 scenario 4 | automation |
| TC-017 | Sets page with no sets shows an empty state | P2 | US1 scenario 5 | none |
| TC-018 | Read failure shows an error with a way to retry | P2 | Edge case: catalog data cannot be read | none |
| TC-019 | Card with missing image, number or rarity shows no broken layout | P3 | Edge case: card with no image, number or rarity | automation |

## Test cases

### TC-001: Sets page lists sets newest release first

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser flow with seeded sets; release order is visible text. Main flow, so regression.
- **Regression folder:** regression/sets
- **Source:** US1 scenario 1 (AC-1: Sets page lists sets by release date)
- **Objective:** Verify that sets page lists sets newest release first.
- **Preconditions:** Three test sets exist with release dates 2099-03-01, 2099-02-01 and 2099-01-01 (names Test Set C, B, A).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | Page loads with a list of sets |
| 2 | Read the order of the three test sets | N/A | Test Set C is before Test Set B, which is before Test Set A |

**Expected Result (overall):** Sets are listed from the newest release date to the oldest.

---

### TC-002: Set page lists the set's cards

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser flow with a seeded set and cards. Core feature, so regression.
- **Regression folder:** regression/sets
- **Source:** US2 scenario 1 (AC-2: A set page lists its cards)
- **Objective:** Verify that set page lists the set's cards.
- **Preconditions:** A test set with 3 cards (name, number, rarity and image set) exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | Test set is listed |
| 2 | Select the test set | N/A | The set page opens and shows the set name and release date |
| 3 | Read the card list | N/A | The 3 cards show image, name, number and rarity |

**Expected Result (overall):** The set page shows the set's name, release date and its cards with image, name, number and rarity.

---

### TC-003: Set page shows 24 cards per page with page controls

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser flow with 30 seeded cards. Paging is the acceptance criterion, so regression.
- **Regression folder:** regression/sets
- **Source:** US3 scenario 1 (AC-3: pagination works)
- **Objective:** Verify that set page shows 24 cards per page with page controls.
- **Preconditions:** A test set with 30 cards exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | 24 cards are shown |
| 2 | Look for page controls | N/A | A next-page control is shown, and no previous-page control is shown |
| 3 | Select the next-page control | N/A | The remaining 6 cards are shown and a previous-page control is shown |

**Expected Result (overall):** Cards are split into pages of 24 with working next and previous controls.

---

### TC-004: Sets page shows 24 sets per page with page controls

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser flow with more than 24 seeded sets. Paging is the acceptance criterion, so regression.
- **Regression folder:** regression/sets
- **Source:** US3 scenario 6 (AC-3: pagination works)
- **Objective:** Verify that sets page shows 24 sets per page with page controls.
- **Preconditions:** More than 24 sets exist (seed enough test sets).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | 24 sets are shown |
| 2 | Select the next-page control | N/A | The next sets are shown, and none of the first page's sets is repeated |

**Expected Result (overall):** The Sets page is paged with 24 sets per page and every set is reachable.

---

### TC-005: Guest browses sets and cards with no sign-in prompt

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser flow, signed out. Access rule, so regression.
- **Regression folder:** regression/sets
- **Source:** US1 scenario 4 (guest browsing)
- **Objective:** Verify that guest browses sets and cards with no sign-in prompt.
- **Preconditions:** Not signed in. A test set with cards exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | The list is shown with no sign-in prompt |
| 2 | Open a set | N/A | The set page and its cards are shown with no sign-in prompt |

**Expected Result (overall):** A visitor who is not signed in can browse sets and their cards.

---

### TC-006: Sets with the same release date are ordered by name

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible order in the browser. A detail, not part of the regression suite.
- **Source:** US1 scenario 2
- **Objective:** Verify that sets with the same release date are ordered by name.
- **Preconditions:** Two test sets share one release date: Test Set Beta and Test Set Alpha.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | The list is shown |
| 2 | Read the order of the two sets | N/A | Test Set Alpha is before Test Set Beta |

**Expected Result (overall):** Sets with the same date are in alphabetical order.

---

### TC-007: Set without a release date is listed last with no date shown

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible order in the browser. A detail, not part of regression.
- **Source:** US1 scenario 3; Edge case: set with no release date
- **Objective:** Verify that set without a release date is listed last with no date shown.
- **Preconditions:** A test set with no release date exists, along with sets that have dates.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page, then go to the last page | /sets | The list is shown |
| 2 | Find the set without a date | N/A | It is after every set that has a date, and no date text is shown for it |

**Expected Result (overall):** A set without a release date is after all dated sets and shows no date.

---

### TC-008: Cards are in natural number order

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Visible order in the browser. Sorting rule that a later change could break, so regression.
- **Regression folder:** regression/sets
- **Source:** US2 scenario 2
- **Objective:** Verify that cards are in natural number order.
- **Preconditions:** A test set with cards numbered 1, 2, 10 and 11 exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | Cards are shown |
| 2 | Read the card numbers in order | N/A | The order is 1, 2, 10, 11 |

**Expected Result (overall):** Card 2 comes before card 10.

---

### TC-009: Sealed products are not listed on a set page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible in the browser with a seeded sealed product. A detail, not part of regression.
- **Source:** US2 scenario 3
- **Objective:** Verify that sealed products are not listed on a set page.
- **Preconditions:** A test set with 2 cards and 1 sealed product exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | The page is shown |
| 2 | Count and read the items | N/A | Only the 2 cards are shown; the sealed product name does not appear |

**Expected Result (overall):** Only cards are shown.

---

### TC-010: Page number is in the address and can be shared

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible in the URL and page. Not part of regression.
- **Source:** US3 scenario 2
- **Objective:** Verify that page number is in the address and can be shared.
- **Preconditions:** A test set with 30 cards exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open page 2 of the set | /sets/<test set code>?page=2 | Page 2 is shown with the remaining 6 cards |
| 2 | Open the same address in a new browser context | same address | Page 2 is shown again |

**Expected Result (overall):** The address carries the page.

---

### TC-011: Last page has no next-page control

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible control state. Not part of regression.
- **Source:** US3 scenario 3
- **Objective:** Verify that last page has no next-page control.
- **Preconditions:** A test set with 30 cards exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the last page of the set | /sets/<test set code>?page=2 | The page is shown |
| 2 | Look for a next-page control | N/A | None is shown |

**Expected Result (overall):** No next-page control on the last page.

---

### TC-012: Invalid or out-of-range page number shows not found

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Browser shows the not-found page. Error handling that other changes could break, so regression.
- **Regression folder:** regression/sets
- **Source:** US3 scenario 4
- **Objective:** Verify that invalid or out-of-range page number shows not found.
- **Preconditions:** A test set with 30 cards exists (2 pages).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a set page beyond the last page | /sets/<test set code>?page=99 | The not-found page is shown |
| 2 | Open a set page with a non-numeric page | /sets/<test set code>?page=abc | The not-found page is shown |
| 3 | Open the Sets page with page 0 | /sets?page=0 | The not-found page is shown |

**Expected Result (overall):** Out-of-range and invalid page numbers show not found.

---

### TC-013: Unknown set code shows not found

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Browser shows the not-found page. Error handling, so regression.
- **Regression folder:** regression/sets
- **Source:** US2 scenario 6
- **Objective:** Verify that unknown set code shows not found.
- **Preconditions:** No set has the code used below.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a set address with an unknown code | /sets/no-such-set | The not-found page is shown |

**Expected Result (overall):** An unknown set shows the not-found page.

---

### TC-014: Selecting a card opens its card page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** The URL after the click is checkable. The card page itself is another ticket, so only the address is checked and the case is not regression.
- **Source:** US2 scenario 5; Edge case: card page may not exist yet
- **Objective:** Verify that selecting a card opens its card page.
- **Preconditions:** A test set with a card exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | Cards are shown |
| 2 | Select a card | N/A | The browser goes to that card's address (/cards/<id>) |

**Expected Result (overall):** A card links to its card page.

---

### TC-015: Paging a set shows every card exactly once

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible in the browser across pages. The paging regression case covers the main behaviour.
- **Source:** US3 scenario 5
- **Objective:** Verify that paging a set shows every card exactly once.
- **Preconditions:** A test set with 30 cards with distinct names exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Collect the card names on page 1 | /sets/<test set code> | 24 distinct names |
| 2 | Collect the card names on page 2 | ?page=2 | 6 distinct names |

**Expected Result (overall):** All 30 cards appear once, none twice.

---

### TC-016: Set with no cards shows an empty state

- **Priority:** P2
- **Labels:** automation
- **Label reason:** Visible empty state with a seeded empty set. Not part of regression.
- **Source:** US2 scenario 4
- **Objective:** Verify that set with no cards shows an empty state.
- **Preconditions:** A test set with no cards exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | An empty-state message is shown and no card list |

**Expected Result (overall):** An empty set shows an empty-state message.

---

### TC-017: Sets page with no sets shows an empty state

- **Priority:** P2
- **Labels:** none
- **Label reason:** Needs a catalog with no sets; the shared test database cannot be emptied from the browser.
- **Source:** US1 scenario 5
- **Objective:** Verify that sets page with no sets shows an empty state.
- **Preconditions:** The catalog has no sets.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | An empty-state message is shown |

**Expected Result (overall):** An empty catalog shows an empty-state message.

---

### TC-018: Read failure shows an error with a way to retry

- **Priority:** P2
- **Labels:** none
- **Label reason:** Needs the database to fail; the browser cannot cause that, and monitoring is outside the browser.
- **Source:** Edge case: catalog data cannot be read
- **Objective:** Verify that read failure shows an error with a way to retry.
- **Preconditions:** The catalog data cannot be read (for example the database is stopped).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sets page | /sets | An error message with a way to retry is shown, not an empty list |
| 2 | Check monitoring | N/A | The error is reported without personal data |

**Expected Result (overall):** A read failure shows an error and is reported.

---

### TC-019: Card with missing image, number or rarity shows no broken layout

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Visible check that the page loads and the card name shows. Not regression.
- **Source:** Edge case: card with no image, number or rarity
- **Objective:** Verify that card with missing image, number or rarity shows no broken layout.
- **Preconditions:** A test set with a card that has no image, number or rarity exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | /sets/<test set code> | The page loads and the card is shown with its name, with a placeholder or blank for missing fields |

**Expected Result (overall):** A card with missing data does not break the page.

---

## Not covered or unclear

- Spec Assumptions (card pages come with C-04; sealed products not browsed; no import changes) are context, not tested, except that the card link address is checked in TC-014.
- Success criteria SC-001 to SC-004 are measures, not steps; the 2-second load figure needs a timing check that is not a manual case.
- Set codes in the Data column are placeholders for seeded test sets.
