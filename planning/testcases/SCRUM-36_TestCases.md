# SCRUM-36: Manual price override - Test Cases

- **Source:** specs/SCRUM-36-manual-price-override/spec.md
- **Generated:** 2026-12-19
- **Total:** 12 test cases (P1: 5, P2: 4, P3: 3)
- **Labels:** automation: 12, regression: 5

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A manual price replaces the market price and feeds the totals | P1 | US1 scenario 1, FR-005, FR-006, FR-008 | automation, regression |
| TC-002 | A manual price affects only its own holding | P1 | US1 scenario 2 | automation, regression |
| TC-003 | Clearing the price returns to the market price | P1 | US2 scenario 2, FR-004 | automation, regression |
| TC-004 | A price entered in VND is used as entered | P1 | US1 scenario 4, FR-003 | automation, regression |
| TC-005 | A visitor or another collector cannot reach the holding | P1 | FR-010, Edge case: signed-out and other users | automation, regression |
| TC-006 | The form shows the saved price and other edits keep it | P2 | US2 scenarios 1 and 3, FR-001 | automation |
| TC-007 | Invalid prices are refused | P2 | FR-002, Edge case: invalid text | automation |
| TC-008 | A holding with no market price can be given one | P2 | US1 scenario 3, FR-007 | automation |
| TC-009 | A save is refused when the price changed elsewhere | P2 | FR-009, Edge case: changed elsewhere | automation |
| TC-010 | A price of 0 is valid | P3 | Edge case: price 0 | automation |
| TC-011 | With no exchange rate a new price is refused | P3 | Edge case: no exchange rate | automation |
| TC-012 | An overridden holding is never merged into | P3 | Edge case: adding the same card again | automation |

## Test cases

### TC-001: A manual price replaces the market price and feeds the totals

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible amounts after a form save; regression: the main flow
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 1, FR-005, FR-006, FR-008
- **Objective:** A set price drives value, gain/loss and totals, and is marked.
- **Preconditions:** Verified, signed-in collector; exchange rate stored; a holding of 2 units, market price $12.34, cost $10.00 each.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | Value $24.68, total $24.68, no "Manual price" |
| 2 | Choose Edit on the holding, enter a price and Save | 15 USD | "Manual price" $15.00 is shown |
| 3 | Read the line and the totals | N/A | Value $30.00, gain/loss +$10.00 (+50.00%), total $30.00, total gain/loss +$10.00 (+50.00%) |

**Expected Result (overall):** All figures use $15.00 and the holding is marked.

### TC-002: A manual price affects only its own holding

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible amounts; regression: wrong scope would corrupt portfolio values
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 2
- **Objective:** Another holding of the same variant keeps the market price.
- **Preconditions:** Verified collector; exchange rate stored; two holdings of one variant (quantity 1, market price $12.34, different purchase dates).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set a price on the first holding and Save | 15 USD | That line shows $15.00 and "Manual price" |
| 2 | Read the second holding and the total | N/A | Second value $12.34, not marked; total $27.34 |

**Expected Result (overall):** Only the edited holding changes.

### TC-003: Clearing the price returns to the market price

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible amounts; regression: acceptance criterion
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 2, FR-004
- **Objective:** An emptied price removes the override.
- **Preconditions:** A holding of 2 units, market price $12.34, with a manual price of $15.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit on the holding | N/A | The price field shows 15 |
| 2 | Empty the price and Save | empty | "Manual price" disappears |
| 3 | Reload and read the line and total | N/A | Value and total $24.68 |

**Expected Result (overall):** The market price applies again.

### TC-004: A price entered in VND is used as entered

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible amounts with a seeded rate; regression: VND local prices are the reason for the feature
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 4, FR-003
- **Objective:** The VND view uses the entered dong; the USD view uses the converted amount.
- **Preconditions:** Verified collector viewing VND; rate 25,000 VND per USD; a holding of 2 units with no cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set a price and Save | 500000 VND | "Manual price" 500,000 ₫, value 1,000,000 ₫, total 1,000,000 ₫; unchanged after the rate changes and the page reloads |
| 2 | Switch the currency to USD | N/A | "Manual price" $20.00, value $40.00, total $40.00 |

**Expected Result (overall):** Each view uses its saved amount.

### TC-005: A visitor or another collector cannot reach the holding

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible page state; regression: access rule
- **Regression folder:** regression/portfolio
- **Source:** FR-010, Edge case: signed-out and other users
- **Objective:** Only the owner can set a price.
- **Preconditions:** A collector's portfolio with a holding.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio address signed out | N/A | A sign-in prompt, no Edit button |
| 2 | Open it signed in as a second collector | N/A | Not found, no Edit button |

**Expected Result (overall):** Nobody but the owner can edit the price.

### TC-006: The form shows the saved price and other edits keep it

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible form values; regression: covered by TC-001 and TC-003 for the main behaviour
- **Source:** US2 scenarios 1 and 3, FR-001
- **Objective:** The form is prefilled, and editing quantity keeps the price.
- **Preconditions:** Holding of 2 units, manual price entered as 400000 VND and already saved; viewing in USD. No rate is needed, since nothing is converted again.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose Edit | N/A | Price 400000, price currency VND |
| 2 | Change quantity and Save | 3 | "Manual price" stays; value is 3 times the unit price |
| 3 | Choose Edit again | N/A | Price still 400000 VND |

**Expected Result (overall):** The override is shown as entered and survives other edits.

### TC-007: Invalid prices are refused

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible validation; regression: the rules are unit tested
- **Source:** FR-002, Edge case: invalid text
- **Objective:** Bad values show an error and save nothing.
- **Preconditions:** A holding with no manual price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter a price and Save | 1,000 USD | Error on the price field |
| 2 | Enter a price and Save | 1.234 USD | Error on the price field |
| 3 | Enter a price and Save | 1000001 USD | Error on the price field |
| 4 | Enter a price and Save | 10.5 VND | Error on the price field |
| 5 | Reload | N/A | No "Manual price" |

**Expected Result (overall):** No invalid price is saved.

### TC-008: A holding with no market price can be given one

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible amounts and message; regression: unit tested
- **Source:** US1 scenario 3, FR-007
- **Objective:** An unpriced holding gets a value and is no longer counted as unpriced.
- **Preconditions:** A holding of 2 units whose variant has no market price; rate stored.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio | N/A | "1 holding has no price and counts as zero." |
| 2 | Set a price and Save | 5 USD | Value $10.00, total $10.00, the message is gone |

**Expected Result (overall):** The manual price values the holding.

### TC-009: A save is refused when the price changed elsewhere

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: two browser tabs; regression: concurrency is covered by unit tests
- **Source:** FR-009, Edge case: changed elsewhere
- **Objective:** A stale form does not overwrite a newer price.
- **Preconditions:** A holding; rate stored; the portfolio open in two tabs.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Edit in tab 1 | N/A | The form opens |
| 2 | In tab 2 set a price and Save | 15 USD | Saved |
| 3 | In tab 1 set a price and Save | 20 USD | "This holding changed, so nothing was saved. Its current values are shown." with $15.00 |

**Expected Result (overall):** The newer price stays.

### TC-010: A price of 0 is valid

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible amounts; regression: minor boundary
- **Source:** Edge case: price 0
- **Objective:** Zero is saved and marked.
- **Preconditions:** A holding with a market price; rate stored.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set a price and Save | 0 USD | "Manual price" $0.00, value $0.00, total $0.00 |

**Expected Result (overall):** A zero price is honoured.

### TC-011: With no exchange rate a new price is refused

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible message; regression: rare data state
- **Source:** Edge case: no exchange rate
- **Objective:** A price that cannot be converted is not saved.
- **Preconditions:** No exchange rate stored; a holding with no manual price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set a price and Save | 15 USD | A message that no exchange rate is stored, so a manual price cannot be saved |
| 2 | Reload | N/A | No "Manual price" |

**Expected Result (overall):** Nothing is saved.

### TC-012: An overridden holding is never merged into

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible list; regression: existing add rule with its own tests
- **Source:** Edge case: adding the same card again
- **Objective:** Adding the same card creates a separate holding.
- **Preconditions:** A holding with a manual price, bought today. No rate is needed, since nothing is converted.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the same variant, condition, date and cost from the card page | same as existing | Added |
| 2 | Open the portfolio | N/A | Two holdings, one marked |
| 3 | Clear the manual price | empty | Still two holdings |

**Expected Result (overall):** No merge happens in either direction.

---

## Not covered or unclear

- Unverified collector (FR-010): a signed-in unverified account cannot be set up reliably in the browser; covered by unit tests of the edit action.
- Removal refused after the price changed (FR-009): covered by unit tests.
- Success criteria SC-001 (under 30 seconds) needs a person to judge.
