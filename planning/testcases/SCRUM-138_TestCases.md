# SCRUM-138: Card page: printing tiles, price box and price chart - Test Cases

- **Source:** specs/SCRUM-138-card-page-redesign/spec.md
- **Generated:** 2026-12-23
- **Total:** 10 test cases (P1: 4, P2: 4, P3: 2)
- **Labels:** automation: 9, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The page shows the card and one tile per printing | P1 | US1-1 | automation, regression |
| TC-002 | The price box follows the chosen printing | P1 | US1-2, US1-3 | automation, regression |
| TC-003 | Add opens the form for the selected printing | P1 | US3-1 | automation, regression |
| TC-004 | A guest is asked to sign in and returns to the card | P1 | US3-2 | automation, regression |
| TC-005 | The chart offers 1W, 1M, 3M and All | P2 | US2-1 | automation, regression |
| TC-006 | A range longer than the history | P2 | US2-2 | automation, regression |
| TC-007 | Hover and keyboard show a day's value | P2 | US2-3 | automation, regression |
| TC-008 | VND amounts and no rate | P2 | FR-006 | automation |
| TC-009 | A printing without a price | P3 | Edge case: no price | automation, regression |
| TC-010 | The page at 360px and without an image | P3 | FR-007, Edge case: no image | none |

## Test cases

### TC-001: The page shows the card and one tile per printing

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1-1
- **Objective:** The page shows the card and one tile per printing.
- **Preconditions:** A card with image, number, rarity and three printings

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | Image, title, set link, number, rarity and three tiles with name, language and price; the first priced one is selected |

**Expected Result (overall):** Image, title, set link, number, rarity and three tiles with name, language and price; the first priced one is selected

---

### TC-002: The price box follows the chosen printing

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1-2, US1-3
- **Objective:** The price box follows the chosen printing.
- **Preconditions:** Two priced printings, one checked 5 days ago

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The price box shows price, 24h change, source, last updated and the add button |
| 2 | Choose the other tile | the stale printing | The box and chart show that printing, with the Stale badge |

**Expected Result (overall):** The box and chart show that printing, with the Stale badge

---

### TC-003: Add opens the form for the selected printing

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US3-1
- **Objective:** Add opens the form for the selected printing.
- **Preconditions:** Signed in, a card with two printings

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose the second tile and press add | N/A | A dialog opens with the add form and that printing preset |
| 2 | Save | quantity 1 | The dialog says the card was added |

**Expected Result (overall):** The dialog says the card was added

---

### TC-004: A guest is asked to sign in and returns to the card

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US3-2
- **Objective:** A guest is asked to sign in and returns to the card.
- **Preconditions:** Signed out; an account exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press add on the card page | N/A | A dialog asks to sign in |
| 2 | Sign in | example.com account | The same card page is shown |

**Expected Result (overall):** The same card page is shown

---

### TC-005: The chart offers 1W, 1M, 3M and All

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US2-1
- **Objective:** The chart offers 1W, 1M, 3M and All.
- **Preconditions:** History of 200 days

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | 1M is selected |
| 2 | Choose 1W, 3M, then All | N/A | The line and its summary follow each range; All starts at the first saved price |

**Expected Result (overall):** The line and its summary follow each range; All starts at the first saved price

---

### TC-006: A range longer than the history

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US2-2
- **Objective:** A range longer than the history.
- **Preconditions:** History of 10 days

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose 1W, then 1M | N/A | 1W draws a line; 1M says "not enough history"; All draws one |

**Expected Result (overall):** 1W draws a line; 1M says "not enough history"; All draws one

---

### TC-007: Hover and keyboard show a day's value

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US2-3
- **Objective:** Hover and keyboard show a day's value.
- **Preconditions:** History of 30 days

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Point at the line | N/A | That day's date and price show |
| 2 | Focus the chart and press the arrow keys | N/A | The date and price move one day at a time |

**Expected Result (overall):** The date and price move one day at a time

---

### TC-008: VND amounts and no rate

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: browser steps with a visible result; regression: one-off or cosmetic check
- **Source:** FR-006
- **Objective:** VND amounts and no rate.
- **Preconditions:** Currency VND

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page with a rate stored | N/A | Amounts in VND and the converted-values note |
| 2 | Open it with no rate | N/A | No amounts and no chart; "Prices in VND are unavailable right now." |

**Expected Result (overall):** No amounts and no chart; "Prices in VND are unavailable right now."

---

### TC-009: A printing without a price

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: browser steps with a visible result; regression: main flow or a rule other changes could break
- **Regression folder:** regression/card-detail
- **Source:** Edge case: no price
- **Objective:** A printing without a price.
- **Preconditions:** One printing never priced

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | Its tile and box show a dash and "Insufficient data"; add is still offered |

**Expected Result (overall):** Its tile and box show a dash and "Insufficient data"; add is still offered

---

### TC-010: The page at 360px and without an image

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a person or something outside the browser; regression: one-off or cosmetic check
- **Source:** FR-007, Edge case: no image
- **Objective:** The page at 360px and without an image.
- **Preconditions:** A card without an image

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the page 360px wide | N/A | A placeholder shows and nothing overflows sideways |

**Expected Result (overall):** A placeholder shows and nothing overflows sideways

---

## Not covered or unclear

- None
