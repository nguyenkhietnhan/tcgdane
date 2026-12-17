# SCRUM-24: C-04 Item detail, basic - Test Cases

- **Source:** specs/SCRUM-24-item-detail-basic/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-24)
- **Generated:** 2026-12-14
- **Total:** 9 test cases (P1: 3, P2: 2, P3: 4)
- **Labels:** automation: 8, regression: 4

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Card page shows image, name, set, number, rarity and all variants | P1 | US1 scenario 1 (AC-1) | automation, regression |
| TC-002 | Set name on the card page opens the set page | P1 | US2 scenario 1 (AC-2) | automation, regression |
| TC-003 | A signed-out visitor sees the full card page | P1 | US1 scenario 3 | automation, regression |
| TC-004 | Prices section shows no price figures | P2 | US3 scenario 1 (AC-3) | automation, regression |
| TC-005 | Missing image, number and rarity do not break the page | P2 | US1 scenario 2 | automation |
| TC-006 | Invalid or unknown id gives a not-found page | P3 | Edge case: id invalid or unknown | automation |
| TC-007 | A sealed product id gives a not-found page | P3 | Edge case: sealed product | automation |
| TC-008 | A card with no variants says so | P3 | Edge case: no variants | automation |
| TC-009 | Data read failure shows an error state | P3 | Edge case: database cannot be read | none |

## Test cases

### TC-001: Card page shows image, name, set, number, rarity and all variants

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: everything is visible in the browser with seeded data; regression: it is the main flow every search and set link depends on.
- **Regression folder:** regression/card-detail (new folder; the page under test is the card page)
- **Source:** US1 scenario 1 (AC-1: shows image, set, number, rarity and all variants)
- **Objective:** Verify that the card page shows all card details and one entry per variant.
- **Preconditions:** An imported card with image, number, rarity and three variants (Normal, Holofoil, Reverse Holofoil, language en).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page `/cards/<id>` | The card's id | The page loads without an error |
| 2 | Look at the card details | N/A | The image, name, set name, number and rarity are shown |
| 3 | Look at the variants | N/A | Three entries are listed, each with its finish and language |

**Expected Result (overall):** All card details and every variant are shown.

---

### TC-002: Set name on the card page opens the set page

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: a click and a URL check in the browser; regression: it links the card to the browsing flow.
- **Regression folder:** regression/card-detail
- **Source:** US2 scenario 1 (AC-2: links back to the set)
- **Objective:** Verify the set link returns the visitor to the set page.
- **Preconditions:** An imported card that belongs to a set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | The card's id | The page loads |
| 2 | Select the set name | N/A | The set page for that set opens (`/sets/<code>`) and shows the set name |

**Expected Result (overall):** The set name leads to the card's set page.

---

### TC-003: A signed-out visitor sees the full card page

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: a fresh browser is signed out and the result is visible; regression: guest access is a rule other changes could break.
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 3
- **Objective:** Verify guests can view the card page without signing in.
- **Preconditions:** Not signed in. An imported card exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | The card's id | The page is shown, with no redirect to sign-in |
| 2 | Look at the page | N/A | Details, variants and the Prices section are visible |

**Expected Result (overall):** The page is shown in full to a signed-out visitor.

---

### TC-004: Prices section shows no price figures

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: the section is the place P-04 builds on and its contract should not silently change.
- **Regression folder:** regression/card-detail
- **Source:** US3 scenario 1 (AC-3: a price section exists; the placeholder was replaced by SCRUM-26)
- **Objective:** Verify the price section shows no amounts.
- **Preconditions:** An imported card.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | The card's id | The page loads |
| 2 | Find the Prices section | N/A | A section headed "Prices" is visible |
| 3 | Read its text | N/A | An unpriced variant's line says "Insufficient data"; no price figures |

**Expected Result (overall):** A Prices section is shown without any price amounts.

---

### TC-005: Missing image, number and rarity do not break the page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded card visible in the browser; regression withheld: a data-quality detail, not a main flow.
- **Source:** US1 scenario 2
- **Objective:** Verify a sparse card still renders.
- **Preconditions:** A card with no image, number or rarity.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | The sparse card's id | The page loads with no error |
| 2 | Look at the image area | N/A | A neutral image placeholder is shown |
| 3 | Look at number and rarity | N/A | They are omitted or shown as a dash |

**Expected Result (overall):** The page renders without error and handles the missing values.

---

### TC-006: Invalid or unknown id gives a not-found page

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: the not-found page is visible; regression withheld: edge case.
- **Source:** Edge case: the id is not a positive whole number, or no product has it
- **Objective:** Verify bad ids are not found.
- **Preconditions:** None.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/cards/abc` | abc | The not-found page is shown |
| 2 | Open `/cards/0` | 0 | The not-found page is shown |
| 3 | Open a card page with an id no product has | 999999999 | The not-found page is shown |

**Expected Result (overall):** Each bad id shows the not-found page.

---

### TC-007: A sealed product id gives a not-found page

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded sealed product and a visible result; regression withheld: edge case.
- **Source:** Edge case: the id belongs to a sealed product
- **Objective:** Verify sealed products have no card page.
- **Preconditions:** A sealed product exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page with the sealed product's id | The sealed product's id | The not-found page is shown |

**Expected Result (overall):** A sealed product id is not found.

---

### TC-008: A card with no variants says so

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded card and visible message; regression withheld: edge case.
- **Source:** Edge case: a card has no variants
- **Objective:** Verify the variants area is not left empty.
- **Preconditions:** A card with no variants.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | The card's id | The page loads |
| 2 | Look at the variants area | N/A | A message says the card has no variants |

**Expected Result (overall):** The page shows a no-variants message instead of an empty area.

---

### TC-009: Data read failure shows an error state

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation withheld: it needs the database to fail, which the browser cannot cause; regression withheld: edge case.
- **Source:** Edge case: the database cannot be read
- **Objective:** Verify an error state is shown and the error is reported without personal data.
- **Preconditions:** The catalog database is unreachable.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a card page | Any id | An error message is shown instead of the page |
| 2 | Check the error report | N/A | The error is reported with no personal data |

**Expected Result (overall):** An error state is shown and the report holds no personal data.

---

## Not covered or unclear

- Edge case "a card has many variants: all are listed": covered by TC-001 listing every variant; no separate case.
- FR-008 (page title) and FR-009 (loading state) are requirements in the spec but not acceptance criteria or listed edge cases; not given their own cases.
- Variant "grade when present": the spec states it but the MVP catalog has no graded variants (D18); no case.
