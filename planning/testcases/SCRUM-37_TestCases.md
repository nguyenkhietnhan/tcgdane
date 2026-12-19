# SCRUM-37: Dashboard value chart - Test Cases

- **Source:** specs/SCRUM-37-dashboard-value-chart/spec.md
- **Generated:** 2026-12-19
- **Total:** 13 test cases (P1: 7, P2: 3, P3: 3)
- **Labels:** automation: 13, regression: 9

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Total value over all portfolios | P1 | US1 scenario 1, FR-001 | automation, regression |
| TC-002 | Gain/loss over holdings with cost and value | P1 | US1 scenarios 2-3, FR-002 | automation, regression |
| TC-003 | 1M chart shown by default with all ranges | P1 | US2 scenario 1, FR-003, SC-002 | automation, regression |
| TC-004 | Picking a range recomputes the chart | P1 | US2 scenario 2, FR-003, FR-004, SC-003 | automation, regression |
| TC-005 | Empty dashboard prompts to add a first card | P1 | US3 scenario 1, FR-008, SC-004 | automation, regression |
| TC-006 | Not enough history for a long range | P1 | US3 scenario 2, FR-005 | automation, regression |
| TC-007 | Guest and other collectors see no values | P1 | FR-010, Edge case: signed out | automation, regression |
| TC-008 | Manual price counts on every day | P2 | US2 scenario 4, FR-004 | automation, regression |
| TC-009 | Days not checked break the line | P2 | US2 scenario 5, FR-006 | automation |
| TC-010 | Dashboard in VND | P2 | US1 scenario 5, FR-009 | automation, regression |
| TC-011 | No holding has any price | P3 | US3 scenario 3, FR-005 | automation |
| TC-012 | Unpriced holding does not blank the chart | P3 | Edge case: no market or manual price | automation |
| TC-013 | VND without an exchange rate | P3 | Edge case: VND with no rate, FR-009 | automation |

## Test cases

### TC-001: Total value over all portfolios

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, visible text; main rule of the feature; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 1, FR-001
- **Objective:** Verify the total covers every portfolio.
- **Preconditions:** Verified collector with two portfolios; one holds a card priced $10.00 x2, the other $5.00 x1

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | USD | The dashboard is above the portfolio list |
| 2 | Read the total value | N/A | $25.00 |

**Expected Result (overall):** The dashboard total is the sum over both portfolios.

### TC-002: Gain/loss over holdings with cost and value

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: money visible in browser; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1 scenarios 2-3, FR-002
- **Objective:** Verify gain/loss amount, percent and coverage note.
- **Preconditions:** One priced holding with a cost and one priced holding without

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | $10.00 x2, cost $8.00; $5.00 x1 no cost | Gain/loss shows +$4.00 (+25.00%) |
| 2 | Read the note next to it | N/A | It says it covers 1 of 2 holdings |

**Expected Result (overall):** Gain/loss counts only holdings with cost and value and says so.

### TC-003: 1M chart shown by default with all ranges

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible radio group and text; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 1, FR-003, SC-002
- **Objective:** Verify the default chart.
- **Preconditions:** A held card whose history reaches back 200 days; no price change since

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | $10.00 x2 | A chart is shown with range 1M selected and options 1D, 7D, 1M, 3M, 6M |
| 2 | Read the chart summary | N/A | First, last, lowest and highest are $20.00, equal to the total |

**Expected Result (overall):** The chart opens at 1M and ends at the total.

### TC-004: Picking a range recomputes the chart

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded history, visible text; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 2, FR-003, FR-004, SC-003
- **Objective:** Verify range values from the saved history.
- **Preconditions:** 2 copies; price $10.00 from 200 days ago, $12.00 on the last checked date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | 1M chart is shown |
| 2 | Pick 7D | N/A | Summary runs from $20.00 to $24.00, without a page reload |
| 3 | Pick 6M | N/A | Lowest $20.00, highest $24.00 |

**Expected Result (overall):** Each range shows current holdings priced on each day.

### TC-005: Empty dashboard prompts to add a first card

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text and navigation; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 1, FR-008, SC-004
- **Objective:** Verify the empty state.
- **Preconditions:** New verified collector with no holdings

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | A prompt says to search for and add a first card; no total, no chart; the portfolio list is shown |
| 2 | Follow the Sets link in the prompt | N/A | The Sets page opens |

**Expected Result (overall):** A new collector is told how to start.

### TC-006: Not enough history for a long range

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 2, FR-005
- **Objective:** Verify the short-history state.
- **Preconditions:** A held card whose first saved price is 10 days before the last checked date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | 1M shows "not enough history" and the total is still shown |
| 2 | Pick 7D | N/A | A chart is shown |

**Expected Result (overall):** Only ranges the history fills are drawn.

### TC-007: Guest and other collectors see no values

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: access rule visible in browser; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** FR-010, Edge case: signed out
- **Objective:** Verify access rules.
- **Preconditions:** Collector A holds cards; collector B holds nothing

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page signed out | N/A | The sign-in prompt is shown and no dashboard |
| 2 | Sign in as collector B and open the Portfolio page | N/A | The empty prompt is shown, none of A's values |

**Expected Result (overall):** Values are private to their owner.

### TC-008: Manual price counts on every day

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 4, FR-004
- **Objective:** Verify a manual price is used across the chart.
- **Preconditions:** A held card with a manual price of $50.00, market price $10.00

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | Total is $50.00 |
| 2 | Read the 1M summary | N/A | First and last are $50.00 |

**Expected Result (overall):** The manual price replaces the market price on all days.

### TC-009: Days not checked break the line

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded price runs, visible text and drawn segments; regression: edge behaviour, checked once for this ticket
- **Source:** US2 scenario 5, FR-006
- **Objective:** Verify missed days are reported.
- **Preconditions:** A held card with history and recorded price runs that miss one day in the range

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | The summary says 1 day in this range not checked |
| 2 | Look at the chart | N/A | The line has a gap (two segments) |

**Expected Result (overall):** Missed days are not drawn as checked.

### TC-010: Dashboard in VND

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded rate, visible text; regression: core behaviour or access rule that other changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 5, FR-009
- **Objective:** Verify dong values.
- **Preconditions:** A stored exchange rate of 25,000; a priced holding $10.00 x2 with cost $8.00 entered in USD and saved as 190,000 VND each

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND | N/A | Total is 500,000 ₫ |
| 2 | Read gain/loss | N/A | +120,000 ₫ |
| 3 | Read the 1M summary | N/A | Values are in dong |

**Expected Result (overall):** All amounts follow the currency.

### TC-011: No holding has any price

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: edge behaviour, checked once for this ticket
- **Source:** US3 scenario 3, FR-005
- **Objective:** Verify the chart state with no prices.
- **Preconditions:** A collector whose only holding has no price

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | Total is $0.00 and the chart area says "not enough history" |

**Expected Result (overall):** Without any price no line is drawn.

### TC-012: Unpriced holding does not blank the chart

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: edge behaviour, checked once for this ticket
- **Source:** Edge case: no market or manual price
- **Objective:** Verify an unpriced holding counts as zero.
- **Preconditions:** One priced holding with full history and one holding without a price

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | $10.00 x1 and unpriced x1 | Total is $10.00 and the 1M chart is shown ending at $10.00 |

**Expected Result (overall):** Unpriced holdings count as zero.

### TC-013: VND without an exchange rate

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: edge behaviour, checked once for this ticket
- **Source:** Edge case: VND with no rate, FR-009
- **Objective:** Verify no amounts without a rate.
- **Preconditions:** No exchange rate stored; a priced holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND and open the Portfolio page | N/A | A message says values are unavailable; no total, gain/loss or chart |

**Expected Result (overall):** No amount is guessed.

---

## Not covered or unclear

- Edge case "very many holdings": load time and paging need 1,000 items; covered by unit tests here and measured in SCRUM-44.
- Edge case "failed read": the browser cannot break the database; covered by unit tests.
- FR-007 keyboard use of the range group: native radio buttons; only presence and labels are checked (TC for the default chart).
- Edge cases "variants checked on different dates" and "purchase date does not limit the chart": calculation rules, covered by unit tests.
- Edge case "changes are reflected on the next view": covered by the server rendering on every request; no separate case.
