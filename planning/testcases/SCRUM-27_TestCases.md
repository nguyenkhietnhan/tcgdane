# SCRUM-27: P-03 USD to VND and currency selector - Test Cases

- **Source:** specs/SCRUM-27-currency-vnd/spec.md
- **Generated:** 2026-12-17
- **Total:** 21 test cases (P1: 10, P2: 6, P3: 5)
- **Labels:** automation: 13, regression: 6

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Selector offers USD and VND, USD by default | P1 | US1 scenario 1; FR-001 | automation, regression |
| TC-002 | A visitor's choice stays on later pages and after reload | P1 | US1 scenario 2; FR-002 | automation, regression |
| TC-003 | A collector's choice is saved on the profile | P1 | US1 scenarios 3 and 4; FR-002; FR-003 | automation, regression |
| TC-004 | One collector's choice does not change another's | P1 | US1 scenario 6 | automation, regression |
| TC-005 | VND shows the converted-values note | P1 | US2 scenario 1; FR-004 | automation, regression |
| TC-006 | First run fills every day since 6 March 2024 | P1 | US3 scenario 1; FR-005; FR-006 | none |
| TC-007 | A later run adds only missing days | P1 | US3 scenario 2; FR-007 | none |
| TC-008 | An unreachable or unusable source stores nothing invalid | P1 | US3 scenario 4; FR-006 | none |
| TC-009 | Rate for a date follows D19 | P1 | US3 scenario 5; FR-008 | none |
| TC-010 | VND is rounded to the nearest 1,000 | P1 | US3 scenario 6; FR-009; Edge case: under 500 | none |
| TC-011 | Switching back to USD is saved | P2 | US1 scenario 5 | automation |
| TC-012 | USD shows no note | P2 | US2 scenario 2; FR-004 | automation |
| TC-013 | The note appears and disappears on switching | P2 | US2 scenario 3 | automation, regression |
| TC-014 | No page gains a price amount | P2 | FR-011 | automation |
| TC-015 | A day missing at the source is skipped | P2 | US3 scenario 3 | none |
| TC-016 | No stored rate does not break pages | P2 | Edge case: no rate stored; SC-004 | automation |
| TC-017 | A failed profile save goes back to the saved currency | P3 | Edge case: save fails; Clarification 1 | none |
| TC-018 | After signing out the browser's last choice applies | P3 | Edge case: after signing out; Clarification 2 | automation |
| TC-019 | An unknown saved value means USD | P3 | Edge case: other value | automation |
| TC-020 | A failing price or rate job does not stop the other | P3 | Edge case: price job fails | none |
| TC-021 | The selector is reachable on a small screen | P3 | Edge case: small screen | automation |

## Test cases

### TC-001: Selector offers USD and VND, USD by default

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible control state; regression: main flow
- **Regression folder:** regression/currency
- **Source:** US1 scenario 1; FR-001
- **Objective:** Verify the offered currencies and the default.
- **Preconditions:** First visit, no saved choice.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The page loads |
| 2 | Read the currency selector | N/A | Exactly USD and VND are offered and USD is selected |

**Expected Result (overall):** The selector offers only USD and VND, with USD selected.

### TC-002: A visitor's choice stays on later pages and after reload

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible control state; regression: main flow
- **Regression folder:** regression/currency
- **Source:** US1 scenario 2; FR-002
- **Objective:** Verify a signed-out choice is remembered.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The page loads |
| 2 | Pick a currency | VND | VND is selected |
| 3 | Open another page | Sets | VND is selected |
| 4 | Reload | N/A | VND is selected |

**Expected Result (overall):** VND stays selected.

### TC-003: A collector's choice is saved on the profile

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: a second browser shows the saved value; regression: data is kept
- **Regression folder:** regression/currency
- **Source:** US1 scenarios 3 and 4; FR-002; FR-003
- **Objective:** Verify the choice follows the account and wins over the browser value.
- **Preconditions:** A verified account with profile currency USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in | test account | Signed in |
| 2 | Pick a currency | VND | VND is selected |
| 3 | In a fresh browser with no choice, sign in with the same account | test account | VND is selected |
| 4 | In another fresh browser pick USD while signed out, then sign in | test account | VND is selected |

**Expected Result (overall):** The profile's currency applies wherever the collector signs in.

### TC-004: One collector's choice does not change another's

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: two accounts in two browsers; regression: data isolation
- **Regression folder:** regression/currency
- **Source:** US1 scenario 6
- **Objective:** Verify isolation of the saved choice.
- **Preconditions:** Two verified accounts, both USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in as the first and pick a currency | VND | VND is selected |
| 2 | In another browser sign in as the second | second account | USD is selected |

**Expected Result (overall):** Only the first collector's currency changed.

### TC-005: VND shows the converted-values note

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: stops a US value being read as local
- **Regression folder:** regression/currency
- **Source:** US2 scenario 1; FR-004
- **Objective:** Verify the note with VND.
- **Preconditions:** A card with at least one variant exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The Prices section shows |
| 2 | Pick a currency | VND | The Prices section shows "Prices are US market values converted to Vietnamese dong." |
| 3 | Reload | N/A | The note is still shown |

**Expected Result (overall):** The note is shown with VND.

### TC-006: First run fills every day since 6 March 2024

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a scheduled job, not a browser; regression: covered by Vitest and pgTAP
- **Source:** US3 scenario 1; FR-005; FR-006
- **Objective:** Verify the backfill.
- **Preconditions:** No stored rates.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | npm run ingest:fx | Every source day from 2024-03-06 to the latest is stored with its source |

**Expected Result (overall):** All source days are stored.

### TC-007: A later run adds only missing days

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: job and database
- **Source:** US3 scenario 2; FR-007
- **Objective:** Verify stored rates are not changed.
- **Preconditions:** Some days stored, with a gap.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | N/A | Only missing days are added; existing rates are unchanged |

**Expected Result (overall):** Stored rates are never changed.

### TC-008: An unreachable or unusable source stores nothing invalid

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a fake source
- **Source:** US3 scenario 4; FR-006
- **Objective:** Verify failure handling.
- **Preconditions:** Earlier rates stored.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job against a failing source | unreachable, zero, text | Nothing invalid is stored, earlier rates stay, the run fails |

**Expected Result (overall):** Failure is reported without bad data.

### TC-009: Rate for a date follows D19

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no page shows a rate yet; covered by Vitest
- **Source:** US3 scenario 5; FR-008
- **Objective:** Verify the lookup rule.
- **Preconditions:** Rates stored for two days with a gap.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for a stored date | that date | That day's rate |
| 2 | Ask for a date in the gap | gap date | The earlier rate |
| 3 | Ask for a date before all rates | older date | The earliest rate |

**Expected Result (overall):** Same, else earlier, else later.

### TC-010: VND is rounded to the nearest 1,000

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no page shows an amount yet; covered by Vitest
- **Source:** US3 scenario 6; FR-009; Edge case: under 500
- **Objective:** Verify rounding.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Convert and format | 499, 500 and 1,500 VND | 0, 1,000 and 2,000 VND |

**Expected Result (overall):** Every VND amount is a multiple of 1,000.

### TC-011: Switching back to USD is saved

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible control state; regression: left out, same path as the profile case
- **Source:** US1 scenario 5
- **Objective:** Verify a saved VND choice can be undone.
- **Preconditions:** A verified account with profile currency VND, signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick a currency | USD | USD is selected |
| 2 | Sign in from a fresh browser | test account | USD is selected |

**Expected Result (overall):** The selector and profile are back to USD.

### TC-012: USD shows no note

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: left out, covered by the switching case
- **Source:** US2 scenario 2; FR-004
- **Objective:** Verify no note with USD.
- **Preconditions:** A card exists; no saved choice.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The note is not shown |

**Expected Result (overall):** No note with USD.

### TC-013: The note appears and disappears on switching

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: depends on page refresh behaviour
- **Regression folder:** regression/currency
- **Source:** US2 scenario 3
- **Objective:** Verify the page updates without a manual reload.
- **Preconditions:** A card page is open with USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick a currency | VND | The note appears |
| 2 | Pick a currency | USD | The note disappears |

**Expected Result (overall):** The note follows the selector.

### TC-014: No page gains a price amount

> Superseded by SCRUM-28 (P-04), which shows amounts and a chart: this now holds only for a variant with no saved price.

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: left out, temporary until P-04
- **Source:** FR-011
- **Objective:** Verify no amounts are shown yet.
- **Preconditions:** A card with a saved price; VND selected.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The Prices section shows no amount |

**Expected Result (overall):** No price amount in either currency.

### TC-015: A day missing at the source is skipped

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a fake source
- **Source:** US3 scenario 3
- **Objective:** Verify a missing day does not fail the run.
- **Preconditions:** The source lacks one day.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the rate job | N/A | That day is skipped and the run succeeds |

**Expected Result (overall):** The run succeeds.

### TC-016: No stored rate does not break pages

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: the test database has no rates; regression: left out, temporary state before the first run
- **Source:** Edge case: no rate stored; SC-004
- **Objective:** Verify pages work without rates.
- **Preconditions:** No stored rates.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick VND and open a card page | VND | The page loads with the note and no error |

**Expected Result (overall):** Selector, note and pages work.

### TC-017: A failed profile save goes back to the saved currency

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: the browser cannot make the save fail
- **Source:** Edge case: save fails; Clarification 1
- **Objective:** Verify failure behaviour.
- **Preconditions:** Signed in; profile writes fail.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Pick the other currency | VND | The selector returns to the saved value, no error page |

**Expected Result (overall):** The failure is quiet and reported to monitoring.

### TC-018: After signing out the browser's last choice applies

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible control state; regression: left out, minor
- **Source:** Edge case: after signing out; Clarification 2
- **Objective:** Verify the choice after sign-out.
- **Preconditions:** A verified account.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in and pick a currency | VND | VND is selected |
| 2 | Sign out | N/A | VND is still selected |

**Expected Result (overall):** The browser keeps its last choice.

### TC-019: An unknown saved value means USD

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: a test can set the cookie; regression: left out, minor
- **Source:** Edge case: other value
- **Objective:** Verify bad values are ignored.
- **Preconditions:** The browser's saved choice is set to EUR.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a page | EUR | USD is selected |

**Expected Result (overall):** USD is used.

### TC-020: A failing price or rate job does not stop the other

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: CI workflow behaviour
- **Source:** Edge case: price job fails
- **Objective:** Verify the two jobs are independent.
- **Preconditions:** The daily workflow.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Make one job step fail | N/A | The other still runs and the run is marked failed |

**Expected Result (overall):** Both run; either failure fails the run.

### TC-021: The selector is reachable on a small screen

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: viewport and visible control; regression: left out, layout detail
- **Source:** Edge case: small screen
- **Objective:** Verify mobile access.
- **Preconditions:** A small viewport.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a page and press Menu | N/A | The currency selector is shown and works |

**Expected Result (overall):** Reachable through Menu.

---

## Not covered or unclear

- SC-001, SC-002 and SC-003 are measures of the cases above, with no case of their own.
- FR-010 (replaceable source) is a design rule, checked in code review.
