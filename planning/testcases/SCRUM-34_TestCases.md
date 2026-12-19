# SCRUM-34: Portfolio value and gain/loss - Test Cases

- **Source:** specs/SCRUM-34-portfolio-value-gain-loss/spec.md
- **Generated:** 2026-12-19
- **Total:** 16 test cases (P1: 7, P2: 5, P3: 4)
- **Labels:** automation: 16, regression: 12

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A holding shows value and gain | P1 | US1-1 | automation, regression |
| TC-002 | A holding shows a loss | P1 | US1-2 | automation, regression |
| TC-003 | Portfolio total and gain/loss are the sums | P1 | US2-1, US2-2 | automation, regression |
| TC-004 | No gain/loss without a cost | P1 | US1-3 | automation, regression |
| TC-005 | No value or gain/loss without a price | P1 | US1-4 | automation, regression |
| TC-006 | Portfolio gain/loss covers only complete holdings | P1 | US2-3 | automation, regression |
| TC-007 | Another collector sees no values | P1 | FR-011 | automation, regression |
| TC-008 | No portfolio gain/loss when none qualifies | P2 | US2-4 | automation |
| TC-009 | Zero cost and zero difference | P2 | US1-5, US1-6 | automation |
| TC-010 | Edit and remove update values and gain/loss | P2 | US2-5 | automation, regression |
| TC-011 | Values in VND use today's rate and the saved cost | P2 | US3-1 | automation, regression |
| TC-012 | VND without a rate shows no values | P2 | US3-2 | automation, regression |
| TC-013 | A dong loss that rounds to zero | P3 | Edge case 1, 2 | automation, regression |
| TC-014 | Gain in USD and loss in VND | P3 | Edge case 3 | automation, regression |
| TC-015 | Small prices and large quantities add up exactly | P3 | Edge case 4, 5 | automation |
| TC-016 | Empty portfolio and the unchanged list | P3 | Edge case 6, FR-012 | automation |

## Test cases

### TC-001: A holding shows value and gain

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text from seeded data; regression: main flow
- **Regression folder:** regression/portfolio
- **Source:** US1-1
- **Objective:** Line value and gain/loss are computed from price, quantity and cost.
- **Preconditions:** Signed-in verified collector; a card priced $12.34; 2 copies held at cost $10.00 each; currency USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | The holding shows "Value: $24.68" and "Gain/loss: +$4.68 (+23.40%)" |

**Expected Result (overall):** Value is price times quantity and gain/loss is value minus cost basis.

### TC-002: A holding shows a loss

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: a wrong sign misleads
- **Regression folder:** regression/portfolio
- **Source:** US1-2
- **Objective:** A loss carries a minus sign.
- **Preconditions:** A card priced $8.00; 1 copy held at cost $10.00; USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | The holding shows "Gain/loss: −$2.00 (−20.00%)" |

**Expected Result (overall):** The loss is shown with a minus sign on amount and percent.

### TC-003: Portfolio total and gain/loss are the sums

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible totals; regression: main flow
- **Regression folder:** regression/portfolio
- **Source:** US2-1, US2-2
- **Objective:** The portfolio figures are the sums of the holdings.
- **Preconditions:** Card A priced $12.34, 2 copies at $10.00; card B priced $8.00, 1 copy at $10.00; USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Total value: $32.68" and "Total gain/loss: +$2.68 (+8.93%)"; no "covers" note |

**Expected Result (overall):** Total value and gain/loss equal the sums.

### TC-004: No gain/loss without a cost

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: acceptance criterion
- **Regression folder:** regression/portfolio
- **Source:** US1-3
- **Objective:** Gain/loss appears only where a cost exists.
- **Preconditions:** A card priced $12.34, 1 copy without a cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | The holding shows "Value: $12.34" and no "Gain/loss" |

**Expected Result (overall):** A holding without a cost has a value and no gain/loss.

### TC-005: No value or gain/loss without a price

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: a false 100% loss would mislead
- **Regression folder:** regression/portfolio
- **Source:** US1-4
- **Objective:** A holding without a price is not reported as a loss.
- **Preconditions:** A card with no price, 1 copy at cost $10.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | The holding shows "Value: —" and no "Gain/loss"; "Total value: $0.00"; no "Total gain/loss" |

**Expected Result (overall):** No price means no value and no gain/loss.

### TC-006: Portfolio gain/loss covers only complete holdings

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible totals and note; regression: money rule
- **Regression folder:** regression/portfolio
- **Source:** US2-3
- **Objective:** Holdings missing a cost or price are left out of gain/loss and the page says so.
- **Preconditions:** Card A priced $12.34, 1 copy at $10.00; card B priced $5.00, 1 copy without cost; card C without price, 1 copy at $10.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Total value: $17.34", "Total gain/loss: +$2.34 (+23.40%)", "Gain/loss covers 1 of 3 holdings. The others have no cost or no price." |

**Expected Result (overall):** Only card A counts toward gain/loss.

### TC-007: Another collector sees no values

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: not-found page; regression: access rule
- **Regression folder:** regression/portfolio
- **Source:** FR-011
- **Objective:** Values are private.
- **Preconditions:** Two collectors, each with a priced holding with a cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | As the first, open the second's portfolio address | N/A | "Page not found"; no total value or gain/loss |

**Expected Result (overall):** No figure of another collector is shown.

### TC-008: No portfolio gain/loss when none qualifies

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible absence; regression: covered by TC-004 and TC-006
- **Source:** US2-4
- **Objective:** Without a qualifying holding there is no total gain/loss.
- **Preconditions:** A priced card held without a cost.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | A total value is shown; no "Total gain/loss" and no "covers" note |

**Expected Result (overall):** Only the total value shows.

### TC-009: Zero cost and zero difference

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: narrow rule covered by unit tests
- **Source:** US1-5, US1-6
- **Objective:** Zero cost has no percent; zero difference has no sign.
- **Preconditions:** A card priced $5.00 held at cost 0; a card priced $10.00 held at cost $10.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | The first shows "Gain/loss: +$5.00" with no percent; the second "Gain/loss: $0.00 (0.00%)" |

**Expected Result (overall):** Both special cases read correctly.

### TC-010: Edit and remove update values and gain/loss

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser actions; regression: edits could leave stale figures
- **Regression folder:** regression/portfolio
- **Source:** US2-5
- **Objective:** Figures follow changes without a reload.
- **Preconditions:** A card priced $10.00, 1 copy at cost $8.00.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Edit the holding and save | Quantity 3 | "Value: $30.00", "Gain/loss: +$6.00 (+25.00%)", total the same |
| 2 | Remove the holding and confirm | N/A | No total value and no total gain/loss; the empty message shows |

**Expected Result (overall):** Figures always match the holdings shown.

### TC-011: Values in VND use today's rate and the saved cost

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text with seeded rates; regression: currency rule
- **Regression folder:** regression/portfolio
- **Source:** US3-1
- **Objective:** VND figures are correct.
- **Preconditions:** Today's rate 26,000; a card priced $12.34, 2 copies with saved cost $10.00 / 250,000 VND; VND selected.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Value: 642,000 ₫", "Gain/loss: +142,000 ₫ (+28.34%)", and the same in the totals |

**Expected Result (overall):** Value is converted at today's rate; cost is the saved dong.

### TC-012: VND without a rate shows no values

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: must not show wrong money
- **Regression folder:** regression/portfolio
- **Source:** US3-2
- **Objective:** No rate, no converted figures.
- **Preconditions:** No stored rate; a priced holding with a cost; VND selected.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "The total in VND is unavailable right now."; no "Value:" and no "Gain/loss"; the saved cost per unit shows |

**Expected Result (overall):** Nothing is converted without a rate.

### TC-013: A dong loss that rounds to zero

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible text with seeded rates; regression: rounding rule, and stored rates are only safe in the suite's run-alone files
- **Regression folder:** regression/portfolio
- **Source:** Edge cases 1 and 2
- **Objective:** A rounded-away loss has no sign on the amount.
- **Preconditions:** Today's rate 26,000; price $10.00; 1 copy with saved cost 260,400 VND; VND selected.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Gain/loss: 0 ₫ (−0.15%)" |

**Expected Result (overall):** The amount is zero and the percent keeps its own sign.

### TC-014: Gain in USD and loss in VND

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible text with seeded rates; regression: currency rule, and stored rates are only safe in the suite's run-alone files
- **Regression folder:** regression/portfolio
- **Source:** Edge case 3
- **Objective:** Each currency uses its own cost basis.
- **Preconditions:** Today's rate 24,000; price $10.50; 1 copy with saved cost $10.00 / 260,000 VND.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page in USD | N/A | "Gain/loss: +$0.50 (+5.00%)" |
| 2 | Select VND | N/A | "Gain/loss: −8,000 ₫ (−3.08%)" |

**Expected Result (overall):** The two currencies may disagree in sign.

### TC-015: Small prices and large quantities add up exactly

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible totals; regression: covered by unit tests
- **Source:** Edge cases 4 and 5
- **Objective:** No drift and full display.
- **Preconditions:** A card priced $0.10, 3 copies; another priced $0.07, 100,000 copies.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Value: $0.30", "Value: $7,000.00", "Total value: $7,000.30" |

**Expected Result (overall):** Amounts are exact.

### TC-016: Empty portfolio and the unchanged list

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: covered by existing SCRUM-31 and SCRUM-30 tests
- **Source:** Edge case 6, FR-012
- **Objective:** Empty portfolios show no totals and the list shows no values.
- **Preconditions:** A collector with an empty portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio page | N/A | "Nothing is in this portfolio yet. Open a card to add it."; no total value or gain/loss |
| 2 | Open /portfolio | N/A | No value or gain/loss appears |

**Expected Result (overall):** No figures without holdings or on the list.

---

## Not covered or unclear

- Signed-out access is already covered by SCRUM-31 TC-008.
- The success criteria (SC-001 to SC-003) are covered by TC-001, TC-003 and TC-004.
