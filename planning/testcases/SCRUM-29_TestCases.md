# SCRUM-29: Price and change in search rows - Test Cases

- **Source:** specs/SCRUM-29-price-change-search-rows/spec.md
- **Generated:** 2026-12-17
- **Total:** 15 test cases (P1: 3, P2: 6, P3: 6)
- **Labels:** automation: 13, regression: 6

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Row shows finish, price and a rise | P1 | AC US1-1 (rise is green with up mark), User story | automation, regression |
| TC-002 | A fall is shown red with a minus and down mark | P1 | AC US1-2 | automation, regression |
| TC-003 | Rows without price data show dashes | P1 | AC US1-4; Edge case: no variants or no priced variant | automation, regression |
| TC-004 | Unchanged price is neutral | P2 | AC US1-3 | automation |
| TC-005 | Row shows the first priced variant and names it | P2 | AC US1-5; FR-002 | automation, regression |
| TC-006 | Row price matches the card page | P2 | FR-003, SC-002 | automation |
| TC-007 | VND price and change with the converted note | P2 | AC US2-1 | automation, regression |
| TC-008 | VND without a rate shows dashes | P2 | AC US2-2; FR-008 | automation |
| TC-009 | Switching currency applies on the next search | P2 | AC US2-3 | automation, regression |
| TC-010 | Short history shows the price and a dash for change | P3 | Edge case: less than one day of history | automation |
| TC-011 | Previous price of zero shows a dash for percent | P3 | Edge case: previous price 0 | automation |
| TC-012 | Stale price has no badge in the row | P3 | Edge case: stale price | automation |
| TC-013 | Failed price read still shows results | P3 | Edge case: prices or rate cannot be read; FR-009 | none |
| TC-014 | Signed-out visitor sees prices | P3 | Edge case: visitor not signed in | automation |
| TC-015 | Narrow screen keeps the row readable | P3 | Edge case: narrow screen | none |

## Test cases

### TC-001: Row shows finish, price and a rise

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: main search behaviour that later changes could break
- **Regression folder:** regression/search
- **Source:** AC US1-1 (rise is green with up mark), User story
- **Objective:** Verify: row shows finish, price and a rise.
- **Preconditions:** A card with a Normal variant priced $10.00 one day before its last checked date and $12.50 on it

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the site and type the card name in the search box | Card name | The card's row appears |
| 2 | Read the row | N/A | Image, name, set, number and rarity, the finish Normal, $12.50, and +$2.50 (+25.00%) in green with an up mark |

**Expected Result (overall):** The row shows the current price and the one-day rise.

### TC-002: A fall is shown red with a minus and down mark

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: main search behaviour that later changes could break
- **Regression folder:** regression/search
- **Source:** AC US1-2
- **Objective:** Verify: a fall is shown red with a minus and down mark.
- **Preconditions:** A card priced $10.00 one day before its last checked date and $7.50 on it

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The row appears |
| 2 | Read price and change | N/A | $7.50 and −$2.50 (−25.00%) in red with a down mark |

**Expected Result (overall):** A fall is told by sign, mark and colour.

### TC-003: Rows without price data show dashes

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: main search behaviour that later changes could break
- **Regression folder:** regression/search
- **Source:** AC US1-4; Edge case: no variants or no priced variant
- **Objective:** Verify: rows without price data show dashes.
- **Preconditions:** One card with no variants and one card whose variant was checked but has no price

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for both cards | Shared name | Both rows appear |
| 2 | Read each row | N/A | A dash for price, a dash for change, no finish name |

**Expected Result (overall):** Cards without data show dashes and are still listed.

### TC-004: Unchanged price is neutral

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** AC US1-3
- **Objective:** Verify: unchanged price is neutral.
- **Preconditions:** A card priced $10.00 since more than one day before its last checked date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The row appears |
| 2 | Read the change | N/A | $0.00 (0.00%) in a neutral colour with no up or down mark |

**Expected Result (overall):** No change is shown as zero, not as a rise or fall.

### TC-005: Row shows the first priced variant and names it

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: main search behaviour that later changes could break
- **Regression folder:** regression/search
- **Source:** AC US1-5; FR-002
- **Objective:** Verify: row shows the first priced variant and names it.
- **Preconditions:** A card with priced Reverse Holofoil and Holofoil variants and an unpriced Normal variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The row appears |
| 2 | Read the row | N/A | The finish Holofoil and the Holofoil price |

**Expected Result (overall):** The row follows the finish order and names the finish.

### TC-006: Row price matches the card page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** FR-003, SC-002
- **Objective:** Verify: row price matches the card page.
- **Preconditions:** A card with one priced variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The row shows a price |
| 2 | Open the row | N/A | The card page opens and shows the same amount for the named finish |

**Expected Result (overall):** Row and card page agree.

### TC-007: VND price and change with the converted note

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: main search behaviour that later changes could break
- **Regression folder:** regression/search
- **Source:** AC US2-1
- **Objective:** Verify: vnd price and change with the converted note.
- **Preconditions:** A rate of 25,000 VND per USD is stored; a card priced $10.00 then $12.50

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select VND in the currency selector | VND | The selector shows VND |
| 2 | Search for the card | Card name | Price 313,000 ₫, change +63,000 ₫ (+25.00%), and the note "Prices are US market values converted to Vietnamese dong." |

**Expected Result (overall):** Rows read in rounded VND with the same percent.

### TC-008: VND without a rate shows dashes

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** AC US2-2; FR-008
- **Objective:** Verify: vnd without a rate shows dashes.
- **Preconditions:** No exchange rate is stored; a priced card

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select VND | VND | The selector shows VND |
| 2 | Search for the card | Card name | Dashes for price and change; no dollar amount and no ₫ amount |

**Expected Result (overall):** No figure is shown under the wrong currency.

### TC-009: Switching currency applies on the next search

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: seeded data, result visible in the browser; regression: a currency switch could break with later changes
- **Regression folder:** regression/search
- **Source:** AC US2-3
- **Objective:** Verify: switching currency applies on the next search.
- **Preconditions:** A rate is stored; a priced card

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The row shows a USD price |
| 2 | Select VND | VND | The selector shows VND |
| 3 | Search for the card again | Card name | The row shows a VND price |

**Expected Result (overall):** Rows follow the selected currency.

### TC-010: Short history shows the price and a dash for change

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** Edge case: less than one day of history
- **Objective:** Verify: short history shows the price and a dash for change.
- **Preconditions:** A card whose first saved price is dated on its last checked date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The price shows and the change is a dash |

**Expected Result (overall):** A price without a day of history has no change.

### TC-011: Previous price of zero shows a dash for percent

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** Edge case: previous price 0
- **Objective:** Verify: previous price of zero shows a dash for percent.
- **Preconditions:** A card priced $0.00 one day before and $1.00 on the last checked date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | $1.00, change +$1.00 and a dash for the percent |

**Expected Result (overall):** No percent is computed from zero.

### TC-012: Stale price has no badge in the row

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** Edge case: stale price
- **Objective:** Verify: stale price has no badge in the row.
- **Preconditions:** A card whose last checked date is more than 48 hours old

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | The price shows and there is no "Stale" text in the row |

**Expected Result (overall):** Rows carry no Stale badge.

### TC-013: Failed price read still shows results

- **Priority:** P3
- **Labels:** none
- **Label reason:** no automation: the browser cannot make the server's price read fail (Vitest covers it); regression: not labelled, a narrow or one-off check
- **Source:** Edge case: prices or rate cannot be read; FR-009
- **Objective:** Verify: failed price read still shows results.
- **Preconditions:** The price read fails while the card search works

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for a card | Card name | The results show with dashes and no search error message |

**Expected Result (overall):** Search survives a price failure.

### TC-014: Signed-out visitor sees prices

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: seeded data, result visible in the browser; regression: not labelled, a narrow or one-off check
- **Source:** Edge case: visitor not signed in
- **Objective:** Verify: signed-out visitor sees prices.
- **Preconditions:** Not signed in; a priced card

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | Price and change show without a sign-in prompt |

**Expected Result (overall):** Prices are public.

### TC-015: Narrow screen keeps the row readable

- **Priority:** P3
- **Labels:** none
- **Label reason:** no automation: readability needs human judgment; regression: not labelled, a narrow or one-off check
- **Source:** Edge case: narrow screen
- **Objective:** Verify: narrow screen keeps the row readable.
- **Preconditions:** A priced card with a long name; a 360 px wide screen

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search for the card | Card name | Name, set and price are readable and nothing needs sideways scrolling |

**Expected Result (overall):** The row fits a phone.

---

## Not covered or unclear

- SC-001 is covered by TC-001 to TC-003; SC-003 (under 500 ms at p95) is a measurement, not a browser case: `GET /api/search` is timed during implementation.
