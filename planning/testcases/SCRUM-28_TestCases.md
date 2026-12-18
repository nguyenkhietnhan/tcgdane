# SCRUM-28: Item price section and chart - Test Cases

- **Source:** specs/SCRUM-28-item-price-chart/spec.md
- **Generated:** 2026-12-17
- **Total:** 21 test cases (P1: 6, P2: 6, P3: 9)
- **Labels:** automation: 20, regression: 10

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A priced variant shows its current USD price with its date | P1 | AC-1 (US1 scenario 1: line reads "Normal · en: $12.34 · Last updated <date>") | automation, regression |
| TC-002 | A VND visitor sees the price converted and the note | P1 | AC-1 (US1 scenario 2) | automation, regression |
| TC-003 | Each priced variant shows its own price | P1 | AC-1 (US1 scenario 3) | automation, regression |
| TC-004 | The chart opens with 1M selected | P1 | AC-2 (US2 scenario 1) | automation, regression |
| TC-005 | Picking a range changes the chart | P1 | AC-2 (US2 scenario 2) | automation, regression |
| TC-006 | A range longer than the history says not enough history | P1 | AC-3 (US3 scenario 1) | automation, regression |
| TC-007 | Picking the other variant changes the chart | P2 | US2 scenario 3 | automation |
| TC-008 | A VND chart uses the same rate as the price | P2 | US2 scenario 5; FR-003 | automation, regression |
| TC-009 | A stale price still shows with the Stale badge | P2 | US1 scenario 4; edge case: stale chart ends on last checked date | automation, regression |
| TC-010 | A variant that never got a price shows Insufficient data | P2 | US1 scenario 5; edge case: no price check | automation, regression |
| TC-011 | An unchanged price draws a level line | P2 | US2 scenario 4 | automation |
| TC-012 | A signed-out visitor sees prices and the chart | P2 | User story; FR-010 | automation, regression |
| TC-013 | One day of history is not enough for any range | P3 | US3 scenario 2 | automation |
| TC-014 | History of exactly 30 days is enough for 1M | P3 | US3 scenario 3 | automation |
| TC-015 | No priced variant means no chart | P3 | Edge case: no priced variant or no variants | automation |
| TC-016 | A checked variant without a saved price shows only its date | P3 | Edge case: checked but no saved price | automation |
| TC-017 | Non-English variants are not offered in the chart | P3 | Edge case: graded and non-English variants | automation |
| TC-018 | VND without a stored rate shows no amounts | P3 | Edge case: VND with no rate; FR-009 | automation |
| TC-019 | Several sources: only the most recently checked one is used | P3 | Edge case: more than one source; FR-001 | automation |
| TC-020 | Range and variant controls work by keyboard | P3 | FR-008 | automation |
| TC-021 | A failed price read shows the error page | P3 | Edge case: card or prices cannot be read | none |

## Test cases

### TC-001: A priced variant shows its current USD price with its date

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** AC-1 (US1 scenario 1: line reads "Normal · en: $12.34 · Last updated <date>")
- **Objective:** Verify the current market price per variant.
- **Preconditions:** USD chosen. A card with a Normal variant whose latest saved price is 12.34 USD (an older, different price also saved), checked today.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the Prices section | N/A | The line reads "Normal · en: $12.34 · Last updated <today's date>" |

**Expected Result (overall):** The line reads "Normal · en: $12.34 · Last updated <today's date>".

### TC-002: A VND visitor sees the price converted and the note

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/currency
- **Source:** AC-1 (US1 scenario 2)
- **Objective:** Verify VND conversion and rounding.
- **Preconditions:** A rate of 26,000 VND per dollar applies today. A Normal variant priced 12.34 USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND | VND | The selection is VND |
| 2 | Open the card page | N/A | The line shows "321,000 ₫" and no dollar amount |
| 3 | Read the Prices section | N/A | "Prices are US market values converted to Vietnamese dong." shows |

**Expected Result (overall):** "Prices are US market values converted to Vietnamese dong." shows.

### TC-003: Each priced variant shows its own price

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** AC-1 (US1 scenario 3)
- **Objective:** Verify prices are per variant.
- **Preconditions:** A card with Normal at 1.00 USD and Holofoil at 5.00 USD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | Each line shows its own amount: $5.00 for Holofoil, $1.00 for Normal |

**Expected Result (overall):** Each line shows its own amount: $5.00 for Holofoil, $1.00 for Normal.

### TC-004: The chart opens with 1M selected

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** AC-2 (US2 scenario 1)
- **Objective:** Verify the chart and its default range.
- **Preconditions:** A variant with saved prices reaching back more than 30 days.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | A chart of that variant shows; 1M is selected; the ranges 1D, 7D, 1M, 3M, 6M are offered; the variant choice lists it |

**Expected Result (overall):** A chart of that variant shows; 1M is selected; the ranges 1D, 7D, 1M, 3M, 6M are offered; the variant choice lists it.

### TC-005: Picking a range changes the chart

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** AC-2 (US2 scenario 2)
- **Objective:** Verify the five ranges.
- **Preconditions:** A variant with saved prices reaching back more than 180 days, with different prices over time.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | 1M is selected |
| 2 | Pick each of 1D, 7D, 3M, 6M | N/A | The picked range is marked selected; the chart and its summary show that range, starting 1, 7, 90 or 180 days before the last checked date |

**Expected Result (overall):** The picked range is marked selected; the chart and its summary show that range, starting 1, 7, 90 or 180 days before the last checked date.

### TC-006: A range longer than the history says not enough history

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** AC-3 (US3 scenario 1)
- **Objective:** Verify the short-history message.
- **Preconditions:** A variant whose earliest saved price is 10 days before its last checked date.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | "not enough history" shows for the default 1M, with no chart |
| 2 | Pick 1D, then 7D | N/A | A chart shows |
| 3 | Pick 3M, then 6M | N/A | "not enough history" shows, with no chart |

**Expected Result (overall):** "not enough history" shows, with no chart.

### TC-007: Picking the other variant changes the chart

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** US2 scenario 3
- **Objective:** Verify the variant choice.
- **Preconditions:** A card with two priced variants with history.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The first priced variant in page order is selected |
| 2 | Pick the other variant | N/A | The chart and summary show the other variant's prices |

**Expected Result (overall):** The chart and summary show the other variant's prices.

### TC-008: A VND chart uses the same rate as the price

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: money conversion; it stores exchange rates, so it runs alone
- **Regression folder:** regression/currency
- **Source:** US2 scenario 5; FR-003
- **Objective:** Verify VND chart values.
- **Preconditions:** Rate 26,000 VND today and a different older rate. A variant with price history.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND and open the card page | VND | The chart summary's prices are in ₫, each converted at 26,000 and rounded to 1,000 |

**Expected Result (overall):** The chart summary's prices are in ₫, each converted at 26,000 and rounded to 1,000.

### TC-009: A stale price still shows with the Stale badge

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 4; edge case: stale chart ends on last checked date
- **Objective:** Verify stale prices.
- **Preconditions:** A variant last checked 5 days ago with price history of over 30 days.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The line shows the amount, the date and "Stale" |
| 2 | Read the chart summary | N/A | The last day shown is the last checked date, not today |

**Expected Result (overall):** The last day shown is the last checked date, not today.

### TC-010: A variant that never got a price shows Insufficient data

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 5; edge case: no price check
- **Objective:** Verify unpriced variants.
- **Preconditions:** A card with one priced variant and one with no price check.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The unpriced line reads "<variant>: Insufficient data" with no amount |
| 2 | Open the variant choice | N/A | The unpriced variant is not listed |

**Expected Result (overall):** The unpriced variant is not listed.

### TC-011: An unchanged price draws a level line

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** US2 scenario 4
- **Objective:** Verify days without a change.
- **Preconditions:** One price saved 40 days ago, checked today.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The 1M chart shows; its first, last, lowest and highest prices are all that price |

**Expected Result (overall):** The 1M chart shows; its first, last, lowest and highest prices are all that price.

### TC-012: A signed-out visitor sees prices and the chart

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data and visible text in the browser; regression: core price, chart or access behaviour that other changes could break
- **Regression folder:** regression/guest-access
- **Source:** User story; FR-010
- **Objective:** Verify public access.
- **Preconditions:** Not signed in. A priced variant with history.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | Price and chart show without asking to sign in (the card's add form, SCRUM-31, has its own prompt) |

**Expected Result (overall):** Price and chart show without asking to sign in (the card's add form, SCRUM-31, has its own prompt).

### TC-013: One day of history is not enough for any range

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** US3 scenario 2
- **Objective:** Verify a single day.
- **Preconditions:** A variant with a price dated on its last checked date only.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and pick each range | 1D, 7D, 1M, 3M, 6M | "not enough history" shows each time |

**Expected Result (overall):** "not enough history" shows each time.

### TC-014: History of exactly 30 days is enough for 1M

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** US3 scenario 3
- **Objective:** Verify the boundary.
- **Preconditions:** Earliest saved price exactly 30 days before the last checked date.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The 1M chart shows |
| 2 | Pick 3M | N/A | "not enough history" shows |

**Expected Result (overall):** "not enough history" shows.

### TC-015: No priced variant means no chart

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: no priced variant or no variants
- **Objective:** Verify the chart is absent.
- **Preconditions:** One card whose variant has no price; one card with no variants.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open each card page | N/A | No chart, range control or variant choice shows |

**Expected Result (overall):** No chart, range control or variant choice shows.

### TC-016: A checked variant without a saved price shows only its date

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: checked but no saved price
- **Objective:** Verify the date-only line.
- **Preconditions:** A variant with a price check and no price point.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The line reads "Normal · en: Last updated <date>" with no amount; no chart |

**Expected Result (overall):** The line reads "Normal · en: Last updated <date>" with no amount; no chart.

### TC-017: Non-English variants are not offered in the chart

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: graded and non-English variants
- **Objective:** Verify they are left out.
- **Preconditions:** A card with a priced English variant and an unpriced Japanese variant.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The Japanese line shows "Insufficient data" and the variant is not in the chart choice |

**Expected Result (overall):** The Japanese line shows "Insufficient data" and the variant is not in the chart choice.

### TC-018: VND without a stored rate shows no amounts

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: VND with no rate; FR-009
- **Objective:** Verify the unavailable message.
- **Preconditions:** No stored rate. A priced variant.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose VND and open the card page | VND | No amounts and no chart; a message says VND prices are unavailable; the date still shows |

**Expected Result (overall):** No amounts and no chart; a message says VND prices are unavailable; the date still shows.

### TC-019: Several sources: only the most recently checked one is used

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: more than one source; FR-001
- **Objective:** Verify the source rule.
- **Preconditions:** A variant with two sources with different prices, one checked more recently.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The amount is the price of the source checked most recently |

**Expected Result (overall):** The amount is the price of the source checked most recently.

### TC-020: Range and variant controls work by keyboard

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data and visible text in the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** FR-008
- **Objective:** Verify keyboard use and the text summary.
- **Preconditions:** A card with two priced variants with history.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Move to the range control with the keyboard and change it | N/A | The range changes and the selected state shows |
| 2 | Change the variant with the keyboard | N/A | The chart summary names the chosen variant |

**Expected Result (overall):** The chart summary names the chosen variant.

### TC-021: A failed price read shows the error page

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: the database cannot be broken from the browser; regression: narrow edge behaviour, covered by unit tests or a one-off check
- **Source:** Edge case: card or prices cannot be read
- **Objective:** Verify no false Insufficient data.
- **Preconditions:** The database cannot be read.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a card page | N/A | The existing error page shows, not "Insufficient data" |

**Expected Result (overall):** The existing error page shows, not "Insufficient data".

---

## Not covered or unclear

- A day on which the daily job did not run looks like an unchanged price (spec edge case): same observable behaviour as the unchanged-price case.
- The failed rate read being reported to error monitoring (FR-009): not visible in the browser and not unit tested (the page reports it to Sentry); checked in code review.
