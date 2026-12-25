# SCRUM-162: Home and priced Explore load with the full price history - Test Cases

- **Source:** specs/SCRUM-162-latest-price-table/spec.md
- **Generated:** 2026-12-26
- **Total:** 9 test cases (P1: 4, P2: 2, P3: 3)
- **Labels:** automation: 3, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Home shows recommended cards with the full history | P1 | US1 scenario 1 | none |
| TC-002 | Price sort and filter give the same cards in the same order | P1 | US1 scenario 2 | automation, regression |
| TC-003 | A newer price is used by the price sort | P1 | US2 scenario 1 | automation, regression |
| TC-004 | Visitors cannot write kept prices | P1 | FR-006 | none |
| TC-005 | Loading an older day keeps the newest price | P2 | US2 scenario 2 | none |
| TC-006 | Existing prices count as soon as the change is applied | P2 | Edge case: existing prices | none |
| TC-007 | Source choice and unpriced printings | P3 | Edge cases: no price, tie | none |
| TC-008 | Corrected and removed prices | P3 | Edge cases: correction, removal | none |
| TC-009 | Card amounts and stale marks are unchanged | P3 | FR-007 | automation, regression |

## Test cases

### TC-001: Home shows recommended cards with the full history

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs the full price history and a timing measurement, not a browser fixture; regression: same.
- **Source:** US1 scenario 1
- **Objective:** Home lists its cards quickly with a large history.
- **Preconditions:** Full catalog and price history (about 7.6 million price points).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Home | N/A | Recommended cards show, well under 3 seconds |

**Expected Result (overall):** No error and the cards show.

### TC-002: Price sort and filter give the same cards in the same order

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: card order is visible in the browser; regression: main flow.
- **Regression folder:** regression/explore
- **Source:** US1 scenario 2, FR-003
- **Objective:** The sort and filter use the price of the printing the tile shows.
- **Preconditions:** Cards with known prices, one with two finishes at different prices, one unpriced.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Explore sorted by price, high to low | `/explore?priced=1&sort=price-desc` | Cards are ordered by the shown price; the unpriced card is absent |
| 2 | Change to low to high | `sort=price-asc` | The order reverses |

**Expected Result (overall):** The order follows the shown prices.

### TC-003: A newer price is used by the price sort

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: order visible in the browser after seeding a price; regression: stale order would be silent.
- **Regression folder:** regression/explore
- **Source:** US2 scenario 1, FR-004
- **Objective:** No further step is needed after a price is saved.
- **Preconditions:** Two priced cards.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the price sort | `sort=price-desc` | The dearer card is first |
| 2 | Save a newer, higher price for the other card and reload | a higher amount | That card is now first |

**Expected Result (overall):** The sort uses the newest price.

### TC-004: Visitors cannot write kept prices

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks database privileges, not a browser.
- **Source:** FR-006
- **Objective:** Only price loads change kept prices.
- **Preconditions:** The database with the change applied.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read kept prices as a visitor | N/A | Rows are returned |
| 2 | Try to add, change and remove one as a visitor and as a collector | N/A | Each is refused |

**Expected Result (overall):** Read only for both.

### TC-005: Loading an older day keeps the newest price

- **Priority:** P2
- **Labels:** none
- **Label reason:** runs the history load, a database function.
- **Source:** US2 scenario 2
- **Objective:** A backfill does not replace a newer price.
- **Preconditions:** A printing with a current price.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Load an older day with another price | yesterday minus 30 days | The kept price is unchanged |

**Expected Result (overall):** The newest price stays.

### TC-006: Existing prices count as soon as the change is applied

- **Priority:** P2
- **Labels:** none
- **Label reason:** applies a database migration.
- **Source:** Edge case: prices that existed before; FR-005
- **Objective:** The kept prices are filled from existing data.
- **Preconditions:** A database with prices, without the change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Apply the database change | N/A | It succeeds |
| 2 | Compare the priced card list with the one computed before | N/A | Identical cards and amounts |

**Expected Result (overall):** Nothing is missing or different.

### TC-007: Source choice and unpriced printings

- **Priority:** P3
- **Labels:** none
- **Label reason:** checks database rows.
- **Source:** Edge cases: newest source without a price, same-day tie; FR-002
- **Objective:** The kept price follows the source rule.
- **Preconditions:** A printing with two sources.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check both sources on the same day | two source names | The first name's price is kept |
| 2 | Check a third source later that has no saved price | newer date | The printing counts as unpriced |

**Expected Result (overall):** The rule matches the previous behaviour.

### TC-008: Corrected and removed prices

- **Priority:** P3
- **Labels:** none
- **Label reason:** checks database rows.
- **Source:** Edge cases: correction, removal; FR-008
- **Objective:** Changes and deletions reach the kept price.
- **Preconditions:** A priced printing.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Correct the price for the same date | another amount | The kept price changes |
| 2 | Remove the price data | N/A | No kept price remains |
| 3 | Price it again, then remove the printing | N/A | No kept price remains |

**Expected Result (overall):** Nothing outdated is kept.

### TC-009: Card amounts and stale marks are unchanged

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: amounts and stale marks are visible; regression: money rules.
- **Regression folder:** regression/explore
- **Source:** FR-007
- **Objective:** Tiles show the same price and stale mark as before.
- **Preconditions:** A card whose price was last checked more than 48 hours ago.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the priced Explore list | `/explore?priced=1` | The tile shows the saved amount with its stale mark, as before the change |

**Expected Result (overall):** Displayed money is unaffected.

---

## Not covered or unclear

- The check on the host database (owner's step; analysis section 9).
