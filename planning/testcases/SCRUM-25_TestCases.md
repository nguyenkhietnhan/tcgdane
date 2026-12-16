# SCRUM-25: P-01 Price adapter and daily ingestion - Test Cases

- **Source:** specs/SCRUM-25-price-adapter-daily-ingestion/spec.md
- **Generated:** 2026-12-17
- **Total:** 25 test cases (P1: 9, P2: 8, P3: 8)
- **Labels:** automation: 0, regression: 19

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | First run stores price, source and date | P1 | US1-1; Edge case: first run | regression |
| TC-002 | Unchanged price adds no row and moves the check date | P1 | US1-2 | regression |
| TC-003 | Changed price adds a row and keeps the old one | P1 | US1-3 | regression |
| TC-004 | Each finish gets its own price | P1 | US1-4 | regression |
| TC-005 | A second run on the same data changes nothing | P1 | US1-5 | regression |
| TC-006 | The job is started by a daily schedule | P1 | US1-6 | none |
| TC-007 | Source unreachable: run fails, prices unchanged | P1 | US2-1 | regression |
| TC-008 | One failing group does not stop the others | P1 | US2-2 | regression |
| TC-009 | A 1st Edition variant never takes an unlimited price | P1 | Edge case: 1st Edition variant | regression |
| TC-010 | Missing setting fails the run and names it | P2 | US2-3 | regression |
| TC-011 | The log shows counts and failures without secrets | P2 | US2-4 | regression |
| TC-012 | A manual rerun after a failure completes without duplicates | P2 | US2-5 | regression |
| TC-013 | Another source implementation follows the same rules | P2 | US3-1 | none |
| TC-014 | One source's run leaves another source's prices | P2 | US3-2 | regression |
| TC-015 | A corrected price for a stored date replaces it | P2 | Edge case: corrected price | regression |
| TC-016 | Older source data changes nothing | P2 | Edge case: older data date | regression |
| TC-017 | A run that prices nothing fails | P2 | Edge case: priced no variant | regression |
| TC-018 | A missing, zero or negative market price is skipped | P3 | Edge case: no market price | regression |
| TC-019 | A source product not in the catalog is ignored | P3 | Edge case: unknown product | none |
| TC-020 | A variant without a product ID is counted | P3 | Edge case: no product ID | none |
| TC-021 | A finish with no matching row gets no price | P3 | Edge case: no matching finish | regression |
| TC-022 | Old finish names are matched | P3 | Edge case: old set finish names; FR-007 | regression |
| TC-023 | A variant that loses its price keeps the last one | P3 | Edge case: price disappears | regression |
| TC-024 | A run stopped halfway is completed by the next | P3 | Edge case: stopped halfway | none |
| TC-025 | Graded and non-English variants get no price | P3 | Edge case: graded and non-English | none |

## Test cases

### TC-001: First run stores price, source and date

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, main flow
- **Regression folder:** regression/prices
- **Source:** US1-1; Edge case: first run
- **Objective:** A matched variant gets a price with its source, USD amount and data date.
- **Preconditions:** A catalog with one variant that has a TCGplayer product ID; a stand-in price source; no stored prices

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Set the source's data date and the variant's finish price | date 2026-12-17, price 2.00 | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the stored price and check record | N/A | Price 2.00, the source name, date 2026-12-17; variant checked on 2026-12-17 |

**Expected Result (overall):** Every matched variant has its first price and check date.

### TC-002: Unchanged price adds no row and moves the check date

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, price history rule
- **Regression folder:** regression/prices
- **Source:** US1-2
- **Objective:** Only the last-checked date moves when the price is the same.
- **Preconditions:** A variant already has a stored price of 2.00 USD from an earlier data date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source the same price on a later date | 2.00, next day | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the stored prices and check record | N/A | Still one price; last-checked date is the new date |

**Expected Result (overall):** No new price is stored for an unchanged value.

### TC-003: Changed price adds a row and keeps the old one

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, price history rule
- **Regression folder:** regression/prices
- **Source:** US1-3
- **Objective:** A new price is stored and history is kept.
- **Preconditions:** A variant already has a stored price of 2.00 USD from an earlier data date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source a different price on a later date | 2.50, next day | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the stored prices | N/A | 2.00 on the old date and 2.50 on the new date |

**Expected Result (overall):** History holds both prices.

### TC-004: Each finish gets its own price

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, a wrong match shows a wrong price
- **Regression folder:** regression/prices
- **Source:** US1-4
- **Objective:** Variants of one product never share another finish's price.
- **Preconditions:** A product with Normal and Reverse Holofoil variants

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source a different price per finish | Normal 1.00, Reverse Holofoil 3.00 | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read both variants' prices | N/A | Normal 1.00, Reverse Holofoil 3.00 |

**Expected Result (overall):** Each variant has only its own finish's price.

### TC-005: A second run on the same data changes nothing

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, idempotency protects stored data
- **Regression folder:** regression/prices
- **Source:** US1-5
- **Objective:** The job is idempotent.
- **Preconditions:** The job has run once for the source's current data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job again with the same data | N/A | Log shows 0 new and 0 changed prices |
| 2 | Read the stored prices | N/A | Identical to before the second run |

**Expected Result (overall):** No price is added or changed.

### TC-006: The job is started by a daily schedule

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, needs a release to main, a one-off check
- **Source:** US1-6
- **Objective:** The job starts once a day without a person.
- **Preconditions:** The workflow is on the default branch

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the price job's workflow definition | N/A | It has one daily schedule and a manual trigger, and no push or pull request trigger |
| 2 | Wait one day after release to main | N/A | One scheduled run appears |

**Expected Result (overall):** The job runs daily by itself.

### TC-007: Source unreachable: run fails, prices unchanged

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, data-loss rule
- **Regression folder:** regression/prices
- **Source:** US2-1
- **Objective:** A total source failure loses nothing and is visible.
- **Preconditions:** A variant already has a stored price of 2.00 USD from an earlier data date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Make the stand-in source unreachable | N/A | N/A |
| 2 | Run the price job | N/A | The run ends as failed and the log gives the reason |
| 3 | Read the stored prices | N/A | Unchanged |

**Expected Result (overall):** Failed run, all earlier prices kept.

### TC-008: One failing group does not stop the others

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, failure isolation
- **Regression folder:** regression/prices
- **Source:** US2-2
- **Objective:** Partial failure saves the rest and names what failed.
- **Preconditions:** Variants in two groups of the source

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Make one group fail | N/A | N/A |
| 2 | Run the price job | N/A | The run ends as failed and names the failed group |
| 3 | Read the other group's prices | N/A | Saved |

**Expected Result (overall):** Healthy groups load and the failure is visible.

### TC-009: A 1st Edition variant never takes an unlimited price

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, a wrong match shows a wrong price
- **Regression folder:** regression/prices
- **Source:** Edge case: 1st Edition variant
- **Objective:** No wrong finish price is stored for 1st Edition.
- **Preconditions:** A 1st Edition variant carrying the unlimited product's ID

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source only unlimited rows for that product | Normal, Holofoil, Unlimited, Unlimited Holofoil | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the variant's prices | N/A | None; the variant is counted as skipped |

**Expected Result (overall):** The 1st Edition variant has no price.

### TC-010: Missing setting fails the run and names it

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, silent success would hide missing prices
- **Regression folder:** regression/prices
- **Source:** US2-3
- **Objective:** A misconfigured job does not report success.
- **Preconditions:** The service role key is not set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The run fails and the message names the missing setting |
| 2 | Read the stored prices | N/A | Unchanged |

**Expected Result (overall):** The run fails with the setting's name.

### TC-011: The log shows counts and failures without secrets

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, public repository logs
- **Regression folder:** regression/prices
- **Source:** US2-4
- **Objective:** One log tells the owner what happened.
- **Preconditions:** Catalog with priced, skipped and failing items

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The job finishes and prints its log |
| 2 | Read the log | N/A | Data date, variants priced, prices new or changed, skips by reason, every failure |
| 3 | Search the log for the URL and the key values | N/A | Not found |

**Expected Result (overall):** The log is complete and holds no secret.

### TC-012: A manual rerun after a failure completes without duplicates

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, recovery path
- **Regression folder:** regression/prices
- **Source:** US2-5
- **Objective:** Retrying by hand is safe.
- **Preconditions:** A run that failed for one group

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Restore the group and run the job by hand | N/A | The run succeeds |
| 2 | Read the stored prices | N/A | The missed group is priced; no price is duplicated |

**Expected Result (overall):** The retry saves only what was missed.

### TC-013: Another source implementation follows the same rules

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, exercised only when the source is replaced
- **Source:** US3-1
- **Objective:** The source can be replaced.
- **Preconditions:** A second stand-in source with its own name

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the job with the second source | N/A | The run succeeds |
| 2 | Read the stored prices | N/A | Stored by the same rules under the second source's name |

**Expected Result (overall):** Matching and storing do not depend on the provider.

### TC-014: One source's run leaves another source's prices

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, data isolation between sources
- **Regression folder:** regression/prices
- **Source:** US3-2
- **Objective:** Sources do not overwrite each other.
- **Preconditions:** One variant with prices from two sources

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the job for one source with a new price | N/A | N/A |
| 2 | Read the other source's prices | N/A | Unchanged |

**Expected Result (overall):** Only the running source's prices change.

### TC-015: A corrected price for a stored date replaces it

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, price history rule
- **Regression folder:** regression/prices
- **Source:** Edge case: corrected price
- **Objective:** A corrected file updates that date only.
- **Preconditions:** Stored prices on two dates

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source a different price for the latest stored date | corrected 2.60 | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the stored prices | N/A | Latest date shows 2.60; earlier date unchanged |

**Expected Result (overall):** Only the corrected date changes.

### TC-016: Older source data changes nothing

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, data-loss rule
- **Regression folder:** regression/prices
- **Source:** Edge case: older data date
- **Objective:** Old data never overwrites newer data.
- **Preconditions:** A variant last checked on a later date than the source's data

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source an older data date and another price | N/A | N/A |
| 2 | Run the price job | N/A | The variant is counted as skipped |
| 3 | Read its prices and check date | N/A | Unchanged |

**Expected Result (overall):** Newer data is kept.

### TC-017: A run that prices nothing fails

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, silent success would hide missing prices
- **Regression folder:** regression/prices
- **Source:** Edge case: priced no variant
- **Objective:** An empty or unmatched run is not a success; skips alone are.
- **Preconditions:** An empty catalog

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The run ends as failed |
| 2 | Add one priceable and one unpriceable variant and run again | N/A | The run succeeds and counts one skip |

**Expected Result (overall):** Only a run with no priced variant fails on that account.

### TC-018: A missing, zero or negative market price is skipped

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, a zero would show a card as worthless
- **Regression folder:** regression/prices
- **Source:** Edge case: no market price
- **Objective:** No price is stored as 0.
- **Preconditions:** A matched variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source no market price, then 0, then -1 | null, 0, -1 | N/A |
| 2 | Run the job for each | N/A | Counted as skipped |
| 3 | Read the stored prices | N/A | No new price, never 0 |

**Expected Result (overall):** Unusable prices are never stored.

### TC-019: A source product not in the catalog is ignored

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, low-risk behaviour
- **Source:** Edge case: unknown product
- **Objective:** Extra source data is harmless.
- **Preconditions:** A source row with a product ID no variant uses

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The job finishes and prints its log |
| 2 | Read the stored prices | N/A | Nothing stored for that product; no failure |

**Expected Result (overall):** The row is ignored.

### TC-020: A variant without a product ID is counted

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, low-risk behaviour
- **Source:** Edge case: no product ID
- **Objective:** Unmatchable variants are reported.
- **Preconditions:** A variant with no TCGplayer product ID and one that has it

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The job finishes and prints its log |
| 2 | Read the log and the stored prices | N/A | The variant is counted as skipped and has no price |

**Expected Result (overall):** Reported, not priced.

### TC-021: A finish with no matching row gets no price

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, a wrong match shows a wrong price
- **Regression folder:** regression/prices
- **Source:** Edge case: no matching finish
- **Objective:** A variant never borrows another finish's price.
- **Preconditions:** A Reverse Holofoil variant

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source only a Normal row for its product | N/A | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the variant's prices | N/A | None; counted as skipped |

**Expected Result (overall):** No price is borrowed.

### TC-022: Old finish names are matched

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, a wrong match shows a wrong price
- **Regression folder:** regression/prices
- **Source:** Edge case: old set finish names; FR-007
- **Objective:** Old sets get prices for the right finish.
- **Preconditions:** Normal, Holofoil and 1st Edition variants of old-set products

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Give the source rows with old names | Unlimited, Unlimited Holofoil, 1st Edition Holofoil | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read the prices | N/A | Normal takes Unlimited, Holofoil takes Unlimited Holofoil, 1st Edition takes a 1st Edition row; an exact name wins |

**Expected Result (overall):** Each old name lands on the right variant.

### TC-023: A variant that loses its price keeps the last one

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: yes, data-loss rule
- **Regression folder:** regression/prices
- **Source:** Edge case: price disappears
- **Objective:** Nothing is deleted.
- **Preconditions:** A variant already has a stored price of 2.00 USD from an earlier data date

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Remove the variant's row from the source on a later date | N/A | N/A |
| 2 | Run the price job | N/A | The job finishes and prints its log |
| 3 | Read its price and check date | N/A | Last price kept; check date did not move |

**Expected Result (overall):** The last known price stays.

### TC-024: A run stopped halfway is completed by the next

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, hard to repeat on demand; idempotency is covered
- **Source:** Edge case: stopped halfway
- **Objective:** Partial writes stay valid.
- **Preconditions:** A catalog larger than one write batch

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Stop the job after some prices are saved | N/A | Saved prices are valid |
| 2 | Run the job again | N/A | All matched variants are priced, without duplicates |

**Expected Result (overall):** The next run completes the rest.

### TC-025: Graded and non-English variants get no price

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, not a browser flow: runs a scheduled job and checks stored rows (Vitest and pgTAP cover it); regression: no, scope changes in P-06
- **Source:** Edge case: graded and non-English
- **Objective:** The job stays within its scope.
- **Preconditions:** A graded variant and a non-English variant with product IDs

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the price job | N/A | The job finishes and prints its log |
| 2 | Read their prices | N/A | None |

**Expected Result (overall):** Only English ungraded variants are priced.

---

## Not covered or unclear

- Success criteria SC-005 (a full run within 30 minutes) has no case: it can only be measured on the hosted database after the owner steps.
- Showing prices, the stale badge, VND conversion and sealed or graded prices are out of scope (spec, Assumptions).
- The TCGdex price fallback is out of scope (spec, Assumptions).
