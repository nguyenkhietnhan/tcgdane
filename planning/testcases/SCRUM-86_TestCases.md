# SCRUM-86: Price Chart Shows Missed Days - Test Cases

- **Source:** specs/SCRUM-86-price-chart-missed-days/spec.md
- **Generated:** 2026-12-18
- **Total:** 15 test cases (P1: 5, P2: 6, P3: 4)
- **Labels:** automation: 10, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The line breaks over days that were not checked | P1 | AC-1.1; Edge case: a data date the source never published | automation, regression |
| TC-002 | The summary says how many days were not checked | P1 | AC-1.2 | automation, regression |
| TC-003 | Days before recording started are drawn as before | P1 | AC-1.6 | automation, regression |
| TC-004 | A clean price run records its data date once | P1 | AC-2.1 | none |
| TC-005 | A run with any failure records no date | P1 | AC-2.2 | none |
| TC-006 | The line is unbroken when every day was checked | P2 | AC-1.3; Edge case: a variant the source left out still draws level | automation |
| TC-007 | A single checked day between gaps shows as a dot | P2 | AC-1.4 | automation |
| TC-008 | The summary starts at the first checked day | P2 | AC-1.5; Edge case: the first day can be a break | automation |
| TC-009 | A saved price or the last checked date counts as checked | P2 | AC-1.7; Edge case: the last day is never a break | automation |
| TC-010 | Running the job again for a recorded date changes nothing | P2 | AC-2.3 | none |
| TC-011 | A date that cannot be recorded fails the run | P2 | AC-2.4 | none |
| TC-012 | Everything keeps working before the database change is applied | P3 | Edge case: the database does not have the change yet | none |
| TC-013 | A source with no recorded date draws as before | P3 | Edge case: no date is recorded for the source yet | automation |
| TC-014 | A short history still says not enough history | P3 | Edge case: a range that does not reach back far enough | automation |
| TC-015 | Search result prices do not change | P3 | Edge case: price rows in search results | automation |

## Test cases

### TC-001: The line breaks over days that were not checked

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: stable core behaviour of the card page that chart changes could break; folder matches the card page
- **Regression folder:** regression/card-detail
- **Source:** AC-1.1; Edge case: a data date the source never published
- **Objective:** Missed days are not drawn as part of the line.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates of the source: 2026-01-02, 01-03, 01-06, 01-09, 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Look at the chart line | N/A | There is no line over Jan 4, 5, 7 and 8 |

**Expected Result (overall):** Unchecked days are breaks in the line.

### TC-002: The summary says how many days were not checked

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: stable core behaviour of the card page that chart changes could break; folder matches the card page
- **Regression folder:** regression/card-detail
- **Source:** AC-1.2
- **Objective:** A screen reader user learns about missed days.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-02, 01-03, 01-06, 01-09, 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Read the text summary | N/A | It says 4 days in the range were not checked |

**Expected Result (overall):** The summary states the number of unchecked days.

### TC-003: Days before recording started are drawn as before

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: stable core behaviour of the card page that chart changes could break; folder matches the card page
- **Regression folder:** regression/card-detail
- **Source:** AC-1.6
- **Objective:** Unknown days are not shown as missed.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-08, 01-09, 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Look at the chart and summary | N/A | The line is unbroken and the summary does not mention unchecked days |

**Expected Result (overall):** Days before the first recorded date are not breaks.

### TC-004: A clean price run records its data date once

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the price job or needs a database state a browser cannot make; Vitest and pgTAP cover it; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-2.1
- **Objective:** Clean runs are recorded.
- **Preconditions:** A catalog with variants the price source covers; a price source that can be controlled.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job with no failure | data date D | The run succeeds |
| 2 | Look at the recorded dates | N/A | D is recorded once for the source |

**Expected Result (overall):** The data date is recorded once.

### TC-005: A run with any failure records no date

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: runs the price job or needs a database state a browser cannot make; Vitest and pgTAP cover it; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-2.2
- **Objective:** Partly failed runs are not recorded.
- **Preconditions:** A catalog with variants the price source covers; a price source that can be controlled.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job once per failure | group not loaded; out of fetch time; changed data date; batch not written; nothing priced | Each run reports a failure |
| 2 | Look at the recorded dates | N/A | No date is recorded |

**Expected Result (overall):** No failed run records a date.

### TC-006: The line is unbroken when every day was checked

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-1.3; Edge case: a variant the source left out still draws level
- **Objective:** No false breaks.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Every date from 2026-01-02 to 01-10 is recorded.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Look at the chart and summary | N/A | The line is unbroken and the summary says nothing about unchecked days |

**Expected Result (overall):** A fully checked range looks as before.

### TC-007: A single checked day between gaps shows as a dot

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-1.4
- **Objective:** A lone checked day stays visible.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-02, 01-03, 01-06, 01-09, 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Look at Jan 6 on the chart | N/A | A dot is shown |

**Expected Result (overall):** An isolated checked day is visible.

### TC-008: The summary starts at the first checked day

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-1.5; Edge case: the first day can be a break
- **Objective:** The summary quotes no unchecked day.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-02 and 01-05 to 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Read the text summary | N/A | It starts at Jan 5, 2026 and says 2 days were not checked |

**Expected Result (overall):** The first amount and date are those of a checked day.

### TC-009: A saved price or the last checked date counts as checked

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-1.7; Edge case: the last day is never a break
- **Objective:** Days with proof of a check are not breaks.
- **Preconditions:** One variant, one test source, last checked 2026-01-10, prices $5.00 on 2026-01-01 and $6.00 on 2026-01-07. Recorded dates: 2026-01-02 only.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Read the text summary | N/A | It says 6 days in the range were not checked, and it ends at Jan 10, 2026 with $6.00 |

**Expected Result (overall):** Jan 7 and Jan 10 are drawn although they were not recorded.

### TC-010: Running the job again for a recorded date changes nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: runs the price job or needs a database state a browser cannot make; Vitest and pgTAP cover it; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-2.3
- **Objective:** Recording is repeatable.
- **Preconditions:** A catalog with variants the price source covers; a price source that can be controlled. Date D is already recorded.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job again | data date D | The run succeeds |
| 2 | Look at the recorded dates | N/A | D is still recorded once |

**Expected Result (overall):** No duplicate and no error.

### TC-011: A date that cannot be recorded fails the run

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: runs the price job or needs a database state a browser cannot make; Vitest and pgTAP cover it; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** AC-2.4
- **Objective:** A lost record is noticed.
- **Preconditions:** A catalog with variants the price source covers; a price source that can be controlled. Recording fails for a reason other than the missing database change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The prices are saved and the run is reported as failed |

**Expected Result (overall):** Saved prices stay and the failure is reported.

### TC-012: Everything keeps working before the database change is applied

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: runs the price job or needs a database state a browser cannot make; Vitest and pgTAP cover it; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** Edge case: the database does not have the change yet
- **Objective:** The release does not depend on the change.
- **Preconditions:** A database without the change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a card page with price history | N/A | Prices and the chart are shown as before |
| 2 | Run the price job | N/A | Prices are saved and no failure is caused by the missing record |

**Expected Result (overall):** Both work without the change.

### TC-013: A source with no recorded date draws as before

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** Edge case: no date is recorded for the source yet
- **Objective:** No breaks without records.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. No date is recorded for the test source.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 7D | The chart shows that range |
| 3 | Look at the chart and summary | N/A | The line is unbroken and the summary does not mention unchecked days |

**Expected Result (overall):** The chart looks as before.

### TC-014: A short history still says not enough history

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** Edge case: a range that does not reach back far enough
- **Objective:** The existing message is kept.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-02, 01-10.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | seeded card | The price history chart is shown |
| 2 | Choose the range | 1M | The chart shows that range |
| 3 | Look below the range choice | N/A | "not enough history" is shown |

**Expected Result (overall):** No chart is drawn for a range longer than the history.

### TC-015: Search result prices do not change

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: form of the chart and its summary is visible in the browser; data is seeded; regression: detail or non-browser behaviour, covered by ticket or unit tests
- **Source:** Edge case: price rows in search results
- **Objective:** Search is unaffected.
- **Preconditions:** A card with one variant has one price check from the test source (last checked 2026-01-10) and a price of $5.00 saved on 2026-01-01. Recorded dates: 2026-01-02 only.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | card name | The row shows $5.00 |
| 2 | Look at the one-day change | N/A | A change of $0.00 is shown |

**Expected Result (overall):** The row is the same as before this change.

---

## Not covered or unclear

- The exact wording of the summary sentence about unchecked days and the look of the dot are not stated in the spec.
- "Any other read error still shows the error page" (first edge case) cannot be caused from the browser; unit tests cover it.
