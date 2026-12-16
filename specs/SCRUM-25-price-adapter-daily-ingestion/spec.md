# Feature Specification: Price adapter and daily ingestion

**Feature Branch**: `tickets/SCRUM-25`

**Created**: 2026-12-17

**Status**: Draft

**Input**: SCRUM-25 (P-01). "As a user, I want current prices without manual updates." An adapter interface with one implementation for the chosen source; every price point stores `source`, USD price and date; a scheduled job runs daily, is idempotent, logs failures and keeps the last known price if a run fails. Analysis: `planning/tickets/SCRUM-25.md`.

## Clarifications

### Session 2026-12-17

- Q: If the source gives a different price for a data date that is already stored (a corrected file), what happens? → A: The stored price for that variant, source and date is replaced. Prices for earlier dates are never changed.
- Q: If the source's data date is older than the date a variant was last checked, what happens? → A: That variant is left as it is and counted as skipped, so old data never overwrites newer data or moves the last-checked date back.
- Q: When does a run with skipped variants count as failed? → A: Skips alone do not fail a run. A run fails on any source or write failure, on a missing setting, or when it priced no variant at all.

## User Scenarios & Testing *(mandatory)*

The "user" who benefits is a collector. The person who sees the job run, and fixes it, is the owner, who operates the product.

### User Story 1 - Current prices are saved every day (Priority: P1)

Once a day, without anyone doing anything, the current US market price of every card variant in the catalog is saved, with the source it came from and the date it applies to.

**Why this priority**: Every price feature (card prices, history charts, portfolio value) needs these prices, and history can only be built from the day saving starts.

**Independent Test**: Run the daily job against a stand-in price source with a small catalog, then read the stored prices.

**Acceptance Scenarios**:

1. **Given** a catalog variant with a TCGplayer product ID and a source that has a market price for its finish, **When** the job runs, **Then** a price is stored for the variant with the source name, the price in USD and the date of the source's data, and the variant is recorded as checked on that date.
2. **Given** a stored price equal to the source's current price, **When** the job runs on a later day, **Then** no new price is stored and the variant's last-checked date moves to the new date.
3. **Given** a stored price different from the source's current price, **When** the job runs on a later day, **Then** a new price is stored for the new date and the earlier price is kept.
4. **Given** one product that has several finishes, **When** the job runs, **Then** each variant gets the price of its own finish only.
5. **Given** the job has already run for the source's current data, **When** it runs again, **Then** no price is added or changed.
6. **Given** nobody starts the job, **When** a day passes, **Then** the job has been started once by its schedule.

---

### User Story 2 - A failed run is visible and loses nothing (Priority: P2)

When the source is down or part of it fails, the owner can see that the run failed and why, and the prices already stored stay as they are.

**Why this priority**: The source is run by one person with no uptime promise. Silent failure or lost prices would show collectors wrong or missing values.

**Independent Test**: Make the stand-in source fail completely or for one set, run the job, and check the result and the stored prices.

**Acceptance Scenarios**:

1. **Given** stored prices, **When** the source cannot be reached, **Then** the run is reported as failed with the reason and every stored price is unchanged.
2. **Given** one group of cards at the source fails, **When** the job runs, **Then** the other groups' prices are saved, the run is reported as failed and names the failed group.
3. **Given** the job is missing a setting it needs to write prices, **When** it starts, **Then** it fails with a message naming the missing setting and does not report success.
4. **Given** a finished run, **When** the owner reads its log, **Then** it shows the data date, how many variants got a price, how many prices were new or changed, how many were skipped and why, and every failure, and it contains no secret values.
5. **Given** a failed run, **When** the owner starts the job again by hand, **Then** it saves what was missed without duplicating anything.

---

### User Story 3 - The price source can be replaced (Priority: P3)

The source is used behind one common interface, so another source can take its place without changing how prices are matched or stored.

**Why this priority**: The source may disappear or change its terms (PRD D18). It matters only when that happens.

**Independent Test**: Run the job with a second, stand-in source and check that prices are stored under that source's name.

**Acceptance Scenarios**:

1. **Given** a different implementation of the price source, **When** the job runs with it, **Then** prices are saved by the same rules and carry that source's name.
2. **Given** prices from two sources for one variant, **When** one source's job runs, **Then** the other source's prices are not changed.

---

### Edge Cases

- A price row without a market price, or with a market price of zero or less, is skipped and counted. No price is ever stored as 0.
- A product at the source that no catalog variant refers to is ignored.
- A variant without a TCGplayer product ID gets no price and is counted.
- A variant whose finish has no matching price row gets no price and is counted. It never takes another finish's price.
- A `1st Edition` variant never takes a `Normal`, `Holofoil`, `Unlimited` or `Unlimited Holofoil` price, even when it carries the unlimited product's ID.
- Old sets name their finishes differently at the source (`Unlimited`, `Unlimited Holofoil`, `1st Edition Holofoil`); these are matched by the rules in FR-007.
- Nothing is deleted when a variant stops having a price at the source: the last known price stays, and its last-checked date stops moving.
- The run priced no variant at all (for example the catalog is empty): it ends as failed. Skipped variants alone do not fail a run.
- The source gives a corrected price for a data date already stored: that date's price is replaced; earlier dates are untouched.
- The source's data date is older than a variant's last-checked date: the variant is left as it is and counted as skipped.
- The source does not answer: each request gives up after a time limit, and after a limit on the whole download the job saves what it has and ends as failed.
- The source publishes new data while the job is reading it: nothing is written and the run ends as failed.
- The job is stopped halfway: what was saved stays valid and the next run completes the rest.
- The job runs for the first time: every matched variant gets its first price.
- Graded and non-English variants get no price from this job (P-06).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST fetch prices through one common price-source interface, with one implementation, TCGCSV (PRD D18). Matching and storing MUST NOT depend on that provider.
- **FR-002**: Each run MUST ask the source for the current US market price of every English, ungraded card variant in the catalog, matched by TCGplayer product ID and finish.
- **FR-003**: Every stored price MUST carry its source, its price in USD and its date. The date is the UTC date of the source's data, not the date of the run.
- **FR-004**: A new price MUST be stored only when the price differs from the latest stored price of the same variant and source. Earlier prices MUST be kept. A different price for a date that is already stored MUST replace that date's price. A source date older than the variant's last-checked date MUST change nothing for that variant.
- **FR-005**: For every variant that got a price from the source, the system MUST record the date of the data it was last checked against, whether or not the price changed.
- **FR-006**: Running the job again on the same source data MUST NOT add or change any price.
- **FR-007**: Within the variant's own product, the finish MUST be matched by exact name first. Otherwise `Normal` takes `Unlimited`, `Holofoil` takes `Unlimited Holofoil`, and `1st Edition` takes `1st Edition Holofoil`. A `1st Edition` variant MUST NOT take `Normal`, `Holofoil`, `Unlimited` or `Unlimited Holofoil`. Any other case gets no price.
- **FR-008**: The job MUST start by itself once a day and MUST also be startable by hand, for the first run or to retry a failed run. No code change or pull request may start it.
- **FR-009**: A failure in one part of the source MUST NOT stop the other parts from loading.
- **FR-010**: Any source or write failure MUST make the run end as failed, with the reason in its log. A missing setting MUST fail the run and name the setting. A run that priced no variant MUST end as failed; skipped variants alone MUST NOT fail it.
- **FR-011**: A failed run MUST NOT delete or overwrite any price from an earlier date.
- **FR-012**: The run log MUST show counts of variants priced, prices added or changed, variants skipped by reason, and failures, and MUST NOT contain secrets.
- **FR-013**: The source MUST be called only from the server side, at most one full fetch a day in normal operation, identifying the product by name in the request, with about 100 ms between requests. Automated tests MUST NOT call the real source.
- **FR-014**: Only the job may write prices. Everyone may still read them.

### Key Entities

- **Price source**: a provider of market prices. It has a name, says which date its data is from, and gives prices per product and finish.
- **Price point**: the market price in USD of one variant from one source, valid from its date until the next price point. Already exists.
- **Price check**: the latest data date on which a source gave a price for a variant. Already exists; used later for the stale badge (P-02).
- **Variant**: a card finish in the catalog, with the TCGplayer product ID it is matched by. Already exists.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a successful run, every variant for which the source has a usable price has a stored price whose last-checked date is the source's data date.
- **SC-002**: A second run on the same data adds 0 and changes 0 prices.
- **SC-003**: After a run in which the source fails completely, 100% of earlier prices are unchanged and the run is shown as failed.
- **SC-004**: In every test case, 0 variants receive the price of another finish.
- **SC-005**: A full run over the whole catalog finishes within 30 minutes.
- **SC-006**: The owner can tell from one run's log, without other tools, whether it succeeded and what failed.

## Assumptions

- The catalog import (C-01) has filled the catalog, including TCGplayer product IDs, in the database the job writes to.
- The TCGdex price fallback named in D18 is not part of this ticket: the sprint plan asks for one implementation.
- Old prices are not pruned; retention is outside this ticket.
- Showing prices (P-04, P-05), the stale badge (P-02), VND conversion and exchange rates (P-03) and sealed or graded prices (P-06) are out of scope.
- Delivery: the work is built and merged into `dev` before the owner applies the database change to the hosted database, confirms the catalog there and releases to `main`. SCRUM-25 stays In Testing until one real run on the hosted database succeeds (owner answer, 2026-12-17).
