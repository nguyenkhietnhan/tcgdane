# SCRUM-31: Add a holding - Test Cases

- **Source:** specs/SCRUM-31-add-holding/spec.md
- **Generated:** 2026-12-19
- **Total:** 33 test cases (P1: 11, P2: 12, P3: 10)
- **Labels:** automation: 25, regression: 25

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Add form offers the choices and defaults | P1 | US1 scenario 1; FR-001 | automation, regression |
| TC-002 | Add a holding without a cost | P1 | US1 scenario 2; FR-009 | automation, regression |
| TC-003 | Matching additions merge | P1 | US2 scenario 1; FR-007 | automation, regression |
| TC-004 | A difference in any matching value makes a separate holding | P1 | US2 scenario 2; FR-007 | automation, regression |
| TC-005 | Signed-out visitor is asked to sign in | P1 | US1 scenario 4; FR-008 | automation, regression |
| TC-006 | Unverified collector cannot save | P1 | US1 scenario 5; FR-008 | none |
| TC-007 | Another collector's portfolio is not found | P1 | US4 scenario 6; FR-008 | automation, regression |
| TC-008 | Signed-out visitor of a portfolio address is asked to sign in | P1 | US4 scenario 7 | automation, regression |
| TC-009 | Cost in USD is saved in both currencies | P1 | US3 scenario 1; FR-006 | automation, regression |
| TC-010 | Cost in VND is saved in both currencies | P1 | US3 scenario 2; FR-006 | automation, regression |
| TC-011 | Portfolio page lists holdings and total | P1 | US4 scenarios 1-2; FR-010 | automation, regression |
| TC-012 | Graded variant asks for no condition | P2 | US1 scenario 3; FR-002 | automation, regression |
| TC-013 | Invalid quantity is refused | P2 | US1 scenario 6; FR-003; FR-012 | automation, regression |
| TC-014 | Invalid cost is refused | P2 | FR-005; FR-012 | automation, regression |
| TC-015 | Invalid purchase date is refused | P2 | FR-004; FR-012 | automation, regression |
| TC-016 | No cost and zero cost stay apart | P2 | US2 scenario 3 | automation, regression |
| TC-017 | Matching additions to two portfolios stay apart | P2 | US2 scenario 4 | automation, regression |
| TC-018 | A holding with a manual price is not merged into | P2 | US2 scenario 5 | none |
| TC-019 | Rate falls back to the nearest date | P2 | US3 scenario 3; FR-006 | automation, regression |
| TC-020 | Saved amounts do not follow rate changes | P2 | US3 scenario 4 | none |
| TC-021 | No stored rate refuses a cost but not a holding | P2 | US3 scenario 5 | automation, regression |
| TC-022 | VND total and missing rate | P2 | US4 scenario 3; edge case: no rate | automation, regression |
| TC-023 | Unpriced holdings count as zero and are counted | P2 | US4 scenario 4; FR-010 | automation, regression |
| TC-024 | Empty portfolio | P3 | US4 scenario 5 | automation, regression |
| TC-025 | Deleted portfolio | P3 | Edge case: portfolio deleted elsewhere | automation, regression |
| TC-026 | Variant of another card is refused | P3 | Edge case: direct request | none |
| TC-027 | Card with no variants has no form | P3 | Edge case: no variants | automation, regression |
| TC-028 | Merge past the quantity limit is refused | P3 | Edge case: past 100,000 | automation, regression |
| TC-029 | Two saves at the same moment | P3 | Edge case: sent twice | none |
| TC-030 | Failed save keeps the input | P3 | Edge case: saving fails; FR-012 | none |
| TC-031 | Failed read shows an error | P3 | Edge case: cannot be read | none |
| TC-032 | More than 1,000 holdings | P3 | Edge case: large portfolio | none |
| TC-033 | A collector ahead of UTC can choose today | P3 | Edge case: time zones | automation, regression |

## Test cases

### TC-001: Add form offers the choices and defaults

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 1; FR-001
- **Objective:** Verify: add form offers the choices and defaults.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | A form "Add to portfolio" shows |
| 2 | Read the fields | N/A | Portfolio "Main" selected, first variant selected, condition NM with NM, LP, MP, HP, DMG offered, quantity 1, today's date, empty cost in the display currency |

**Expected Result (overall):** The form opens with the stated defaults.

### TC-002: Add a holding without a cost

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US1 scenario 2; FR-009
- **Objective:** Verify: add a holding without a cost.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The form shows |
| 2 | Set quantity and save | 2 | A message says 2 were added to "Main", with a link to it; the page stays on the card |
| 3 | Follow the link | N/A | The holding shows quantity 2, condition NM, today's date and no cost |

**Expected Result (overall):** The holding is saved as entered.

### TC-003: Matching additions merge

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 1; FR-007
- **Objective:** Verify: matching additions merge.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card | quantity 2, cost 10 USD | Saved |
| 2 | Add it again with the same values | quantity 3 | The message says it was added to an existing holding |
| 3 | Open the portfolio | N/A | One holding with quantity 5 |

**Expected Result (overall):** Matching additions become one holding.

### TC-004: A difference in any matching value makes a separate holding

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 2; FR-007
- **Objective:** Verify: a difference in any matching value makes a separate holding.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant and a second ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card | quantity 1, cost 10 USD | Saved |
| 2 | Add it five more times, each changing one value | variant; condition LP; yesterday's date; cost 11 USD; cost in VND | Each is saved |
| 3 | Open the portfolio | N/A | Six holdings of quantity 1 |

**Expected Result (overall):** Only full matches merge.

### TC-005: Signed-out visitor is asked to sign in

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 4; FR-008
- **Objective:** Verify: signed-out visitor is asked to sign in.
- **Preconditions:** Signed out; a seeded card

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | The card shows; a sign-in prompt shows instead of the form |
| 2 | Choose "Sign in" and sign in | a verified account | The same card page opens, with the form |

**Expected Result (overall):** Signed-out visitors cannot add and come back after signing in.

### TC-006: Unverified collector cannot save

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, an unverified account cannot sign in on the test stack; regression: no, not stable or not reachable enough to re-run
- **Source:** US1 scenario 5; FR-008
- **Objective:** Verify: unverified collector cannot save.
- **Preconditions:** Signed in, email not verified

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a card page and save the form | defaults | A message says the email must be verified first; nothing is saved |

**Expected Result (overall):** Unverified accounts save nothing.

### TC-007: Another collector's portfolio is not found

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenario 6; FR-008
- **Objective:** Verify: another collector's portfolio is not found.
- **Preconditions:** Two collectors, each with a holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | As the second, open the first's portfolio address | N/A | The "not found" page shows |
| 2 | Open an address that does not exist | random id | The "not found" page shows |

**Expected Result (overall):** Portfolios are private.

### TC-008: Signed-out visitor of a portfolio address is asked to sign in

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenario 7
- **Objective:** Verify: signed-out visitor of a portfolio address is asked to sign in.
- **Preconditions:** Signed out; a collector's portfolio exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio address | N/A | The sign-in prompt shows; nothing of the portfolio |
| 2 | Sign in | the owner | The same portfolio opens |

**Expected Result (overall):** Sign-in returns to the portfolio.

### TC-009: Cost in USD is saved in both currencies

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 1; FR-006
- **Objective:** Verify: cost in USD is saved in both currencies.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant; a rate of 26,000 on the purchase date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card | cost 10 USD | Saved |
| 2 | Open the portfolio in USD | N/A | Cost per copy $10.00 |
| 3 | Select VND | N/A | Cost per copy 260,000 ₫ |

**Expected Result (overall):** Both amounts are kept from one entry.

### TC-010: Cost in VND is saved in both currencies

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 2; FR-006
- **Objective:** Verify: cost in VND is saved in both currencies.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant; a rate of 26,000 on the purchase date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card | cost 260000 VND | Saved |
| 2 | Open the portfolio in VND | N/A | Cost per copy 260,000 ₫ |
| 3 | Select USD | N/A | Cost per copy $10.00 |

**Expected Result (overall):** Both amounts are kept from one entry.

### TC-011: Portfolio page lists holdings and total

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenarios 1-2; FR-010
- **Objective:** Verify: portfolio page lists holdings and total.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant priced 12.34 USD

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card | quantity 2 | Saved |
| 2 | On the Portfolio page choose "Main" | N/A | Its page lists the card, set, variant, condition, quantity, date and cost; total $24.68 |
| 3 | Add 1 more from the card page and reopen | quantity 1 | Total $37.02 |

**Expected Result (overall):** The total follows each addition at once.

### TC-012: Graded variant asks for no condition

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 3; FR-002
- **Objective:** Verify: graded variant asks for no condition.
- **Preconditions:** Signed in; a card with a graded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and choose the graded variant | N/A | No condition is asked |
| 2 | Save | defaults | The holding is saved without a condition |

**Expected Result (overall):** Graded copies have no condition.

### TC-013: Invalid quantity is refused

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 6; FR-003; FR-012
- **Objective:** Verify: invalid quantity is refused.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter a quantity and a cost and save | quantity 0, cost 5 | A message on quantity; nothing saved; the typed values remain |
| 2 | Repeat | quantity 1.5, then 100001 | The same |

**Expected Result (overall):** Only 1 to 100,000 whole copies are accepted.

### TC-014: Invalid cost is refused

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** FR-005; FR-012
- **Objective:** Verify: invalid cost is refused.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save with a bad cost | -1; 1.005 USD; 1000001 USD; 10.5 VND | A message on cost each time; nothing saved; typed values remain |

**Expected Result (overall):** Cost limits are enforced.

### TC-015: Invalid purchase date is refused

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** FR-004; FR-012
- **Objective:** Verify: invalid purchase date is refused.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save with a bad date | tomorrow; 1995-12-31; empty | A message on the date; nothing saved; typed values remain |

**Expected Result (overall):** Dates outside the range are refused.

### TC-016: No cost and zero cost stay apart

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 3
- **Objective:** Verify: no cost and zero cost stay apart.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card twice without a cost | quantity 1 | One holding of 2 |
| 2 | Add it with a cost of 0 | quantity 1 | A second holding |

**Expected Result (overall):** A cost of 0 is a cost.

### TC-017: Matching additions to two portfolios stay apart

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US2 scenario 4
- **Objective:** Verify: matching additions to two portfolios stay apart.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant and a portfolio "Binder"

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add the card to "Main", then the same to "Binder" | quantity 1 | Each portfolio has one holding of 1 |

**Expected Result (overall):** Merging stays inside a portfolio.

### TC-018: A holding with a manual price is not merged into

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, a manual price cannot be set in the app yet (H-07); regression: no, not stable or not reachable enough to re-run
- **Source:** US2 scenario 5
- **Objective:** Verify: a holding with a manual price is not merged into.
- **Preconditions:** A holding with a manual price, seeded

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a matching copy | same values | A separate holding is made |

**Expected Result (overall):** A manual price never spreads to new copies.

### TC-019: Rate falls back to the nearest date

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 3; FR-006
- **Objective:** Verify: rate falls back to the nearest date.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant; rates only on two known dates

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add with a date after the earlier rate and no rate of its own | cost 10 USD | VND cost uses the earlier rate |
| 2 | Add with a date before every rate | cost 10 USD | VND cost uses the nearest later rate |

**Expected Result (overall):** D19 fallback applies.

### TC-020: Saved amounts do not follow rate changes

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, covered by the stored amounts; changing a rate is a data-job matter; regression: no, not stable or not reachable enough to re-run
- **Source:** US3 scenario 4
- **Objective:** Verify: saved amounts do not follow rate changes.
- **Preconditions:** A holding with a cost; then the rate is changed

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio in VND | N/A | The cost is unchanged |

**Expected Result (overall):** Stored costs are fixed.

### TC-021: No stored rate refuses a cost but not a holding

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US3 scenario 5
- **Objective:** Verify: no stored rate refuses a cost but not a holding.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant; no rate stored

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save with a cost | 10 USD | A message; nothing saved |
| 2 | Clear the cost and save | N/A | Saved |

**Expected Result (overall):** A cost needs a rate.

### TC-022: VND total and missing rate

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenario 3; edge case: no rate
- **Objective:** Verify: vND total and missing rate.
- **Preconditions:** A portfolio holding 2 of a 12.34 USD variant; rate 26,000 today

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select VND and open the portfolio | N/A | Total 642,000 ₫ and the converted-values note |
| 2 | Remove all rates and reload | N/A | No total; the page says VND is unavailable |

**Expected Result (overall):** VND is converted at today's rate or not shown.

### TC-023: Unpriced holdings count as zero and are counted

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenario 4; FR-010
- **Objective:** Verify: unpriced holdings count as zero and are counted.
- **Preconditions:** A portfolio with one priced (12.34 USD) and one unpriced holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the portfolio | N/A | Total $12.34 and one line saying 1 holding has no price |

**Expected Result (overall):** Missing prices are stated.

### TC-024: Empty portfolio

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** US4 scenario 5
- **Objective:** Verify: empty portfolio.
- **Preconditions:** An empty portfolio

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open it | N/A | An empty state with a link to the sets |

**Expected Result (overall):** Emptiness is explained.

### TC-025: Deleted portfolio

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** Edge case: portfolio deleted elsewhere
- **Objective:** Verify: deleted portfolio.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant and a portfolio "Binder"

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and select Binder | N/A | Selected |
| 2 | Delete Binder elsewhere, then save | N/A | "That portfolio no longer exists." and nothing saved |

**Expected Result (overall):** A stale choice is reported.

### TC-026: Variant of another card is refused

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, needs a forged request; regression: no, not stable or not reachable enough to re-run
- **Source:** Edge case: direct request
- **Objective:** Verify: variant of another card is refused.
- **Preconditions:** A signed-in collector

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a save naming another card's variant | N/A | Refused |

**Expected Result (overall):** The variant must belong to the card.

### TC-027: Card with no variants has no form

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/card-detail
- **Source:** Edge case: no variants
- **Objective:** Verify: card with no variants has no form.
- **Preconditions:** Signed in; a card without variants

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page | N/A | No add form |

**Expected Result (overall):** Nothing to add, no form.

### TC-028: Merge past the quantity limit is refused

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** Edge case: past 100,000
- **Objective:** Verify: merge past the quantity limit is refused.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add | quantity 100000 | Saved |
| 2 | Add the same again | quantity 1 | Refused with a message; still 100,000 |

**Expected Result (overall):** The limit holds across merges.

### TC-029: Two saves at the same moment

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, concurrency is checked against the database, not the browser; regression: no, not stable or not reachable enough to re-run
- **Source:** Edge case: sent twice
- **Objective:** Verify: two saves at the same moment.
- **Preconditions:** A database with the current change

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send the same save twice at once | N/A | One holding with the quantity counted twice |

**Expected Result (overall):** Adding is atomic.

### TC-030: Failed save keeps the input

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, the browser cannot break the database behind the app; regression: no, not stable or not reachable enough to re-run
- **Source:** Edge case: saving fails; FR-012
- **Objective:** Verify: failed save keeps the input.
- **Preconditions:** The service refuses writes

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save the form | any values | A not-saved message; the values remain |

**Expected Result (overall):** Nothing typed is lost.

### TC-031: Failed read shows an error

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, the browser cannot break reads; regression: no, not stable or not reachable enough to re-run
- **Source:** Edge case: cannot be read
- **Objective:** Verify: failed read shows an error.
- **Preconditions:** The database cannot be read

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a portfolio | N/A | The error page with a retry |

**Expected Result (overall):** A failure never looks empty.

### TC-032: More than 1,000 holdings

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, heavy data set; paging is unit-tested; regression: no, not stable or not reachable enough to re-run
- **Source:** Edge case: large portfolio
- **Objective:** Verify: more than 1,000 holdings.
- **Preconditions:** A portfolio with 1,001 holdings

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open it | N/A | All are listed and totalled |

**Expected Result (overall):** No silent cut-off.

### TC-033: A collector ahead of UTC can choose today

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible in the browser with seeded data; regression: core add-holding behaviour that later changes could break
- **Regression folder:** regression/portfolio
- **Source:** Edge case: time zones
- **Objective:** Verify: a collector ahead of UTC can choose today.
- **Preconditions:** Signed in as a verified collector with the default portfolio "Main"; a seeded card with an ungraded variant; browser time zone ahead of UTC

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page and save | defaults | Saved with the local date |

**Expected Result (overall):** Local today is accepted.

---

## Not covered or unclear

- SC-001 (under 30 seconds) is a usability measure, not a test step.
- Out-of-scope notes (H-03 to H-07, sealed products, analytics event) are not tested.
