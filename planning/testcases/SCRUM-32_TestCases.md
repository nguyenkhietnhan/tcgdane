# SCRUM-32: Edit and remove holding - Test Cases

- **Source:** specs/SCRUM-32-edit-and-remove-holding/spec.md
- **Generated:** 2026-12-19
- **Total:** 18 test cases (P1: 6, P2: 7, P3: 5)
- **Labels:** automation: 18, regression: 7

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Editing the quantity updates the holding and the total | P1 | AC: scenario 1.1 (FR-003, FR-010) | automation, regression |
| TC-002 | Editing only the quantity keeps the saved cost | P1 | AC: scenario 1.4 (FR-005) | automation, regression |
| TC-003 | A new cost is converted at the purchase date's rate | P1 | AC: scenario 1.3 (FR-005) | automation, regression |
| TC-004 | Removal asks one confirmation and then removes | P1 | AC: scenarios 2.1, 2.2 (FR-009, FR-010) | automation, regression |
| TC-005 | Cancelling the removal keeps the holding | P1 | AC: scenario 2.3 | automation, regression |
| TC-006 | Another collector's portfolio cannot be opened or changed | P1 | FR-011, SC-004 | automation, regression |
| TC-007 | The condition of an ungraded card can be changed | P2 | AC: scenario 1.2 | automation |
| TC-008 | Clearing the cost removes it | P2 | AC: scenario 1.5 (FR-006) | automation |
| TC-009 | Cancelling an edit changes nothing | P2 | AC: scenario 1.6 | automation |
| TC-010 | Invalid values are refused and kept in the form | P2 | AC: scenario 1.7 (FR-004) | automation |
| TC-011 | Only one edit form or confirmation is open at a time | P2 | FR-001 | automation |
| TC-012 | A stale edit is not saved | P2 | Edge case: holding changed (FR-008) | automation, regression |
| TC-013 | A stale removal is not applied | P2 | Edge case: holding changed (FR-008) | automation |
| TC-014 | Removing the last holding shows the empty state | P3 | AC: scenario 2.4 | automation |
| TC-015 | A holding that no longer exists is reported | P3 | Edge case: no longer exists | automation |
| TC-016 | A signed-out collector is sent to sign in | P3 | Edge case: signed out (FR-011) | automation |
| TC-017 | A graded card has no condition field | P3 | Edge case: graded card | automation |
| TC-018 | Holdings made identical by an edit both stay | P3 | Edge case: identical holdings (FR-007) | automation |

## Test cases

### TC-001: Editing the quantity updates the holding and the total

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** AC: scenario 1.1 (FR-003, FR-010)
- **Objective:** Verify that a quantity edit is saved and counted.
- **Preconditions:** A verified collector is signed in; the portfolio holds 1 copy of a card with a market price of $10.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | Total value: $10.00; the holding has Edit and Remove |
| 2 | Choose Edit | N/A | A form shows quantity 1, the current condition and cost |
| 3 | Change the quantity and save | 3 | The holding shows Quantity: 3 and Total value: $30.00 |

**Expected Result (overall):** The new quantity and total show without a reload.

### TC-002: Editing only the quantity keeps the saved cost

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** AC: scenario 1.4 (FR-005)
- **Objective:** Verify that an unchanged cost is not converted again.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding with a VND cost whose stored USD value differs from today's rate.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit | N/A | The cost field shows the amount as typed, with VND selected |
| 2 | Change the quantity and save | 2 | The quantity is 2 |
| 3 | Switch the currency to USD | USD | Cost per unit is the originally saved USD value |

**Expected Result (overall):** Both saved cost amounts are unchanged.

### TC-003: A new cost is converted at the purchase date's rate

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** AC: scenario 1.3 (FR-005)
- **Objective:** Verify that the purchase date's rate is used.
- **Preconditions:** An exchange rate is stored for the holding's past purchase date and a different one for a later date. A verified collector is signed in; the portfolio holds a holding without a cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit and enter a cost | 10 USD | N/A |
| 2 | Save | N/A | Cost per unit: $10.00 |
| 3 | Switch the currency to VND | VND | The cost equals 10 times the purchase date's rate, rounded to 1,000 |

**Expected Result (overall):** The cost is saved at the purchase date's rate.

### TC-004: Removal asks one confirmation and then removes

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** AC: scenarios 2.1, 2.2 (FR-009, FR-010)
- **Objective:** Verify that one confirmation removes the holding.
- **Preconditions:** A verified collector is signed in; the portfolio holds two priced holdings.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Remove on one holding | N/A | One confirmation with Cancel; both holdings still listed |
| 2 | Confirm | N/A | The holding is gone and the total counts only the other |
| 3 | Open the portfolio list | N/A | The portfolio shows 1 holding |

**Expected Result (overall):** Two actions remove the holding and the totals follow.

### TC-005: Cancelling the removal keeps the holding

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** AC: scenario 2.3
- **Objective:** Verify that Cancel changes nothing.
- **Preconditions:** A verified collector is signed in; the portfolio holds one holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Remove | N/A | A confirmation appears |
| 2 | Choose Cancel | N/A | The confirmation closes and the holding stays |

**Expected Result (overall):** Nothing is removed.

### TC-006: Another collector's portfolio cannot be opened or changed

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** FR-011, SC-004
- **Objective:** Verify that holdings are private.
- **Preconditions:** A second collector owns a portfolio with a holding; a verified collector is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the other collector's portfolio address | N/A | A not found page, with no holding, Edit or Remove |

**Expected Result (overall):** Nothing of another collector can be changed.

### TC-007: The condition of an ungraded card can be changed

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** AC: scenario 1.2
- **Objective:** Verify that a condition edit is saved.
- **Preconditions:** A verified collector is signed in; the portfolio holds an ungraded card in NM.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit, pick a condition and save | LP | The holding shows Condition: LP |

**Expected Result (overall):** The new condition is shown.

### TC-008: Clearing the cost removes it

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** AC: scenario 1.5 (FR-006)
- **Objective:** Verify that an empty cost removes the cost.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding with a cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit, clear the cost and save | (empty) | Cost per unit shows a dash |

**Expected Result (overall):** The holding has no cost.

### TC-009: Cancelling an edit changes nothing

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** AC: scenario 1.6
- **Objective:** Verify that Cancel discards the form.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding of 1 copy.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit and change the quantity | 5 | N/A |
| 2 | Choose Cancel | N/A | The holding shows Quantity: 1 |

**Expected Result (overall):** Nothing changes.

### TC-010: Invalid values are refused and kept in the form

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** AC: scenario 1.7 (FR-004)
- **Objective:** Verify that limits are the same as for adding.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit and enter an invalid quantity and cost | quantity 0, cost 1.234 USD | N/A |
| 2 | Save | N/A | A message at each field; the typed values stay |
| 3 | Choose Cancel | N/A | The holding is unchanged |

**Expected Result (overall):** Nothing invalid is saved.

### TC-011: Only one edit form or confirmation is open at a time

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** FR-001
- **Objective:** Verify that one action at a time.
- **Preconditions:** A verified collector is signed in; the portfolio holds two holdings.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit on the first | N/A | Its form opens |
| 2 | Choose Remove on the second | N/A | The form closes and only the confirmation shows |

**Expected Result (overall):** Never two open.

### TC-012: A stale edit is not saved

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser, data seeded; regression: money, data-loss, access or main-flow rule
- **Regression folder:** regression/portfolio
- **Source:** Edge case: holding changed (FR-008)
- **Objective:** Verify that an edit does not overwrite a newer change.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding of 1 copy.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit | N/A | The form opens |
| 2 | Change the holding elsewhere | quantity 4 | N/A |
| 3 | Enter a quantity and save | 2 | A message says the holding changed; it shows Quantity: 4 |

**Expected Result (overall):** The newer value is kept.

### TC-013: A stale removal is not applied

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** Edge case: holding changed (FR-008)
- **Objective:** Verify that a removal does not delete a changed holding.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding of 1 copy.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Remove | N/A | A confirmation appears |
| 2 | Change the holding elsewhere | quantity 4 | N/A |
| 3 | Confirm | N/A | A message says the holding changed; it stays with Quantity: 4 |

**Expected Result (overall):** The changed holding is kept.

### TC-014: Removing the last holding shows the empty state

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** AC: scenario 2.4
- **Objective:** Verify that the empty state returns.
- **Preconditions:** A verified collector is signed in; the portfolio holds one holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Remove it and confirm | N/A | The empty portfolio message is shown |

**Expected Result (overall):** No list or total is left.

### TC-015: A holding that no longer exists is reported

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** Edge case: no longer exists
- **Objective:** Verify that a removed holding gives a message.
- **Preconditions:** A verified collector is signed in; the portfolio holds two holdings.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit on one | N/A | The form opens |
| 2 | Delete that holding elsewhere | N/A | N/A |
| 3 | Save | N/A | A no longer exists message; the holding leaves the list |

**Expected Result (overall):** The list is read again.

### TC-016: A signed-out collector is sent to sign in

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** Edge case: signed out (FR-011)
- **Objective:** Verify that no change without a session.
- **Preconditions:** A verified collector is signed in; the portfolio holds a holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit | N/A | The form opens |
| 2 | End the session elsewhere | cookies cleared | N/A |
| 3 | Save | N/A | The sign-in page, with the portfolio as the return address |

**Expected Result (overall):** Nothing changes when signed out.

### TC-017: A graded card has no condition field

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** Edge case: graded card
- **Objective:** Verify that graded cards have no condition.
- **Preconditions:** A verified collector is signed in; the portfolio holds a graded card.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit | N/A | No Condition field is shown |

**Expected Result (overall):** Only quantity and cost can be changed.

### TC-018: Holdings made identical by an edit both stay

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible in the browser, data seeded; regression: narrow behaviour, kept with the ticket
- **Source:** Edge case: identical holdings (FR-007)
- **Objective:** Verify that an edit never merges.
- **Preconditions:** A verified collector is signed in; the portfolio holds two holdings of one variant differing only in condition.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Edit one to the other's condition and save | NM | Two holdings are still listed |

**Expected Result (overall):** No merge.

---

## Not covered or unclear

- Unverified email (edge case): an unverified account cannot sign in through the browser; covered by unit and database tests.
- No stored exchange rate (edge case) and a failing save (edge case): need a database with no rates or a broken service; covered by unit tests.
- Direct requests against another collector's holding (FR-011): covered by database tests.
