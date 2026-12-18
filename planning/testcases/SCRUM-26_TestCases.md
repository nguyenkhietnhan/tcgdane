# SCRUM-26: History snapshots and stale badge - Test Cases

- **Source:** specs/SCRUM-26-history-snapshots-stale-badge/spec.md
- **Generated:** 2026-12-17
- **Total:** 17 test cases (P1: 7, P2: 4, P3: 6)
- **Labels:** automation: 14, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Prices section shows each variant's last updated date | P1 | US1 AC-1 | automation, regression |
| TC-002 | Each variant shows its own date | P1 | US1 AC-2 | automation, regression |
| TC-003 | Unchanged price checked today is not stale | P1 | US1 AC-3 | automation, regression |
| TC-004 | Price older than 48 hours is marked Stale | P1 | US2 AC-1 | automation, regression |
| TC-005 | Price 48 hours old or less is not stale | P1 | US2 AC-2 | automation, regression |
| TC-006 | Variant without a price shows Insufficient data | P1 | US3 AC-1 | automation, regression |
| TC-007 | Signed-out visitor sees the freshness information | P1 | User story (signed in or not); FR-007 | automation, regression |
| TC-008 | A late daily run does not make prices stale | P2 | US2 AC-3 | none |
| TC-009 | Priced and unpriced variants each show their own state | P2 | US3 AC-2 | automation, regression |
| TC-010 | Prices section shows no amounts or charts | P2 | FR-006 | automation |
| TC-011 | Daily price history is kept | P2 | AC: daily snapshot per variant; FR-001 | none |
| TC-012 | Card with no variants shows Insufficient data | P3 | US3 AC-3 | automation |
| TC-013 | Non-English variant shows Insufficient data | P3 | Edge case: graded and non-English variants | automation |
| TC-014 | Newest check date across sources is shown | P3 | Edge case: more than one source | automation |
| TC-015 | A data date later than now is not stale | P3 | Edge case: data date later than the current time | automation |
| TC-016 | A variant the source stopped pricing keeps its date and is stale | P3 | Edge case: stopped having a price | automation |
| TC-017 | A failed price read shows the error page | P3 | Edge case: prices cannot be read | none |

## Test cases

### TC-001: Prices section shows each variant's last updated date

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, visible text; regression: main flow of the ticket
- **Regression folder:** regression/card-detail
- **Source:** US1 AC-1
- **Objective:** Verify a checked variant shows its date.
- **Preconditions:** A card with one variant that has a price checked on a known past date.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the Prices section | check date 16 December 2020 | The variant's line reads its finish and language and "Last updated Dec 16, 2020" |

**Expected Result (overall):** Each priced variant shows its check date as a date without a time.

---

### TC-002: Each variant shows its own date

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: wrong-variant data would mislead
- **Regression folder:** regression/card-detail
- **Source:** US1 AC-2
- **Objective:** Verify dates are per variant.
- **Preconditions:** A card with two variants checked on different dates.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the Prices section | two different check dates | Each variant's line shows its own date |

**Expected Result (overall):** No variant shows another variant's date.

---

### TC-003: Unchanged price checked today is not stale

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, visible text; regression: easy to break when price history is read
- **Regression folder:** regression/card-detail
- **Source:** US1 AC-3
- **Objective:** Verify the check date, not the price date, is shown.
- **Preconditions:** A variant with a price point 30 days old and a check date of today.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | price date today-30, check date today | Today's date; no "Stale" badge |

**Expected Result (overall):** An unchanged but freshly checked price counts as current.

---

### TC-004: Price older than 48 hours is marked Stale

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible badge; regression: core freshness rule
- **Regression folder:** regression/card-detail
- **Source:** US2 AC-1
- **Objective:** Verify the badge.
- **Preconditions:** A variant last checked 5 days ago.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | check date today-5 | "Last updated <date>" and a "Stale" badge |

**Expected Result (overall):** An old price is marked Stale and keeps its date.

---

### TC-005: Price 48 hours old or less is not stale

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: core freshness rule
- **Regression folder:** regression/card-detail
- **Source:** US2 AC-2
- **Objective:** Verify no false badge.
- **Preconditions:** A variant last checked yesterday (UTC).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | check date today-1 | The date, with no "Stale" badge |

**Expected Result (overall):** A recent price has no badge.

---

### TC-006: Variant without a price shows Insufficient data

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: acceptance criterion
- **Regression folder:** regression/card-detail
- **Source:** US3 AC-1
- **Objective:** Verify the no-price state.
- **Preconditions:** A variant that never got a price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | N/A | "Insufficient data", no date, no "Stale" badge |

**Expected Result (overall):** A missing price is stated.

---

### TC-007: Signed-out visitor sees the freshness information

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser flow; regression: access rule
- **Regression folder:** regression/card-detail
- **Source:** User story (signed in or not); FR-007
- **Objective:** Verify public access.
- **Preconditions:** Not signed in; a priced variant.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The card and its prices load without asking to sign in |
| 2 | Read the Prices section | N/A | The last updated date is visible |

**Expected Result (overall):** No sign-in is needed.

---

### TC-008: A late daily run does not make prices stale

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: depends on the server clock, which a browser test cannot set; regression: covered by unit tests
- **Source:** US2 AC-3
- **Objective:** Verify a healthy feed with a late run is never stale.
- **Preconditions:** Data dated D; the next run starts some hours late.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Judge the price's age before and after the late run | data date D, time D+2 04:00 UTC or earlier | Not stale |

**Expected Result (overall):** A healthy feed is never marked stale.

---

### TC-009: Priced and unpriced variants each show their own state

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible text; regression: covers all states together
- **Regression folder:** regression/card-detail
- **Source:** US3 AC-2
- **Objective:** Verify states do not leak between variants.
- **Preconditions:** A card with a fresh, a stale and an unpriced variant.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the three lines | N/A | Date only; date with "Stale"; "Insufficient data" |

**Expected Result (overall):** Each variant has exactly one of the three states.

---

### TC-010: Prices section shows no amounts or charts

> Superseded by SCRUM-28 (P-04), which shows amounts and a chart: this now holds only for a variant with no saved price.

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible text; regression: temporary until P-04
- **Source:** FR-006
- **Objective:** Verify scope.
- **Preconditions:** A priced variant.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the Prices section | stored price 12.34 | No "$", "USD", "VND", "12.34" or chart |

**Expected Result (overall):** Only freshness is shown.

---

### TC-011: Daily price history is kept

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks database rows, not a browser; regression: covered by the P-01 pgTAP tests
- **Source:** AC: daily snapshot per variant; FR-001
- **Objective:** Verify history storage.
- **Preconditions:** The price job has run on two days.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the stored price history | N/A | Each change has a dated price; the latest check date is recorded; nothing is deleted |

**Expected Result (overall):** History exists from day one.

---

### TC-012: Card with no variants shows Insufficient data

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: minor empty case
- **Source:** US3 AC-3
- **Objective:** Verify the empty case.
- **Preconditions:** A card with no variants.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the Prices section | N/A | "Insufficient data" |

**Expected Result (overall):** The Prices section is never blank.

---

### TC-013: Non-English variant shows Insufficient data

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data; regression: same state as TC-006
- **Source:** Edge case: graded and non-English variants
- **Objective:** Verify variants the job does not price.
- **Preconditions:** A card with a variant in another language and no price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | language ja | "Insufficient data" |

**Expected Result (overall):** Unpriced kinds of variant say so.

---

### TC-014: Newest check date across sources is shown

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data, visible text; regression: only one source exists today
- **Source:** Edge case: more than one source
- **Objective:** Verify the newest date wins.
- **Preconditions:** A variant checked by two sources on different dates.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | source A today-10, source B today | Today's date; no "Stale" badge |

**Expected Result (overall):** The newest date is used.

---

### TC-015: A data date later than now is not stale

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: unlikely clock edge
- **Source:** Edge case: data date later than the current time
- **Objective:** Verify no false badge.
- **Preconditions:** A variant with a check date of tomorrow.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | check date today+1 | The date, with no "Stale" badge |

**Expected Result (overall):** A future date is not stale.

---

### TC-016: A variant the source stopped pricing keeps its date and is stale

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible text; regression: same behaviour as TC-004
- **Source:** Edge case: stopped having a price
- **Objective:** Verify the last date stays.
- **Preconditions:** A variant whose last check is weeks old.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The page loads |
| 2 | Read the variant's line | check date today-30 | That date with "Stale" |

**Expected Result (overall):** The last date is kept and marked stale.

---

### TC-017: A failed price read shows the error page

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a browser test cannot break the database read; regression: covered by unit tests
- **Source:** Edge case: prices cannot be read
- **Objective:** Verify no false Insufficient data.
- **Preconditions:** The database read fails.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The existing error page; no "Insufficient data" |

**Expected Result (overall):** A failed read is never shown as missing data.

---

## Not covered or unclear

- SC-002 and SC-003 (timing outcomes) are checked by the unit tests of the 48-hour rule, not by a manual case.
