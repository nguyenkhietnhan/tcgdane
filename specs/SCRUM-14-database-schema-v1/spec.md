# Feature Specification: Database Schema v1

**Feature Branch**: `tickets/SCRUM-14`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "planning\tickets\SCRUM-14.md" (readiness report for SCRUM-14, story F-02)

## Clarifications

### Session 2026-12-11

- Q: How should daily card prices be saved, so that price history fits in the free database? → A: Check prices daily, but save a new price record only when the price changes; the last saved price stands for the days in between.
- Q: Which conditions can a collector choose for an ungraded card? → A: Near Mint, Lightly Played, Moderately Played, Heavily Played or Damaged. Sealed products and graded cards have no condition.
- Q: Should preview versions of the app and the live site share one hosted database, or have one each? → A: One shared database for now, split before beta users arrive (Q-02).

## User Scenarios & Testing *(mandatory)*

This is groundwork with no screens. The "users" here are the owner, who builds later stories on this data model, and the collectors and visitors whose data and access it protects.

### User Story 1 - Each collector's data is private (Priority: P1)

A collector's profile, portfolios, holdings and watched items can be seen and changed only by that collector. Visitors and other collectors cannot reach them by any route, even one that bypasses the app's screens. When a collector's account is deleted, all of that data goes with it.

**Why this priority**: A single leak of one person's collection and spending would destroy trust, and adding protection after data exists is riskier than building it in.

**Independent Test**: Create two test collectors with their own data, then try every read, create, change and delete as each of them and as a signed-out visitor.

**Acceptance Scenarios**:

1. **Given** collectors A and B each have a portfolio with holdings and watches, **When** A asks for portfolios, holdings, watches or profiles, **Then** only A's own records are returned.
2. **Given** the same data, **When** A tries to change or delete a record of B, **Then** nothing of B's changes.
3. **Given** the same data, **When** A tries to add a holding to B's portfolio, or move one of A's holdings into it, **Then** the attempt is refused.
4. **Given** a signed-out visitor, **When** they ask for any profile, portfolio, holding or watch, **Then** they get nothing, and they cannot create any.
5. **Given** a collector on the free plan, **When** they try to change their own plan, **Then** the plan stays unchanged.
6. **Given** a collector with data, **When** their account is deleted, **Then** no profile, portfolio, holding or watch of theirs remains, and other collectors' data is untouched.

---

### User Story 2 - The catalog and prices have a home (Priority: P1)

The owner can record games, sets, products, the variants of each product and each variant's price changes over time, with where each price came from. Anyone, signed in or not, can read this information; only the system's own background jobs can change it. Loading the same data twice does not create duplicates.

**Why this priority**: The catalog import (C-01) and the daily price job (P-01) cannot start without it.

**Independent Test**: Record one card with two finishes and one sealed product, add prices, repeat the same load, and read everything back as a signed-out visitor.

**Acceptance Scenarios**:

1. **Given** an empty database, **When** a card with Normal and Reverse Holofoil finishes is recorded, **Then** it is one product with two variants, each able to carry its own price.
2. **Given** two finishes that share one marketplace product ID, **When** both are recorded, **Then** both are accepted as separate variants.
3. **Given** a card with no marketplace product ID, rarity or image, or a sealed product with no card number, **When** it is recorded, **Then** it is accepted.
4. **Given** a price already recorded for a variant, date and source, **When** the same one is recorded again, **Then** no second record is created.
5. **Given** a price, **When** it is recorded without a source, **Then** it is refused.
6. **Given** a variant whose price was checked today and has not changed, **When** it is read, **Then** the last saved price is its current price, and today shows as the last check.
7. **Given** a signed-out visitor or a signed-in collector, **When** they read the catalog and prices, **Then** they can; **When** they try to add, change or delete any of it, **Then** they cannot.

---

### User Story 3 - A collection can be recorded truthfully (Priority: P2)

A collector's holdings keep what they own, in what condition, when they bought it and what they paid, in both US dollars and Vietnamese dong. A collector can also record their own price for a holding, and can watch items they do not own.

**Why this priority**: Portfolio stories (Sprint 3) depend on it, and getting the money fields wrong now would mean converting real user data later.

**Independent Test**: As one test collector, create holdings with and without cost and override price, and several holdings of the same variant, then read them back and compare.

**Acceptance Scenarios**:

1. **Given** a portfolio, **When** a holding is saved with a variant, condition and quantity but no cost, **Then** it is accepted and its purchase date is today.
2. **Given** a holding with a cost, **When** it is saved, **Then** the US dollar amount, the dong amount and the currency the collector typed are all kept exactly.
3. **Given** a cost or override price with one of those three missing, **When** it is saved, **Then** it is refused.
4. **Given** a holding of a variant, **When** a second holding of the same variant is added to the same portfolio with a different purchase date, cost or condition, **Then** both are kept.
5. **Given** a watched variant, **When** the same collector watches it again, **Then** there is still only one watch.

---

### User Story 4 - The database can be rebuilt from the project (Priority: P2)

The owner can create the whole data structure on an empty database from files kept in the project, applied in a fixed order, and change it later by adding a new step.

**Why this priority**: One person operates the product, so the database must be reproducible and its history visible.

**Independent Test**: Start from an empty database, apply all steps, and run the checks for stories 1-3.

**Acceptance Scenarios**:

1. **Given** an empty database, **When** all change steps in the project are applied, **Then** the complete structure and its access rules exist with no manual step, and the Pokémon game is present.
2. **Given** a proposed change to the project, **When** its automated checks run and an access rule is missing or broken, **Then** the checks fail.

### Edge Cases

- A condition outside the allowed list is refused, as is a condition on a sealed or graded holding, or an ungraded card without one.
- A quantity of zero, a negative quantity or a negative amount is refused. A cost of zero is allowed (a gift).
- Removing a catalog variant that someone holds or watches is refused, so no collection silently loses items.
- Deleting a portfolio removes its holdings.
- A graded copy and an ungraded copy of the same card are different variants, as are two languages of it.
- A new record type added without access rules must be caught by the automated checks, not exposed.
- The price on a day with no record is the most recent earlier price from the same source. Before the first record there is no price.
- Money amounts must come back exactly as saved, with no rounding drift, including large dong amounts.

## Requirements *(mandatory)*

### Functional Requirements

**Catalog and prices**

- **FR-001**: The system MUST organise the catalog as game → set → product → variant, with nothing that only works for Pokémon. A product is either a card or a sealed product.
- **FR-002**: A variant MUST be identified by its finish, language and, where graded, grading company and grade.
- **FR-003**: A variant MUST be able to hold the references needed to match it with outside sources: the catalog source's card ID, the marketplace product ID and the finish. Several variants MUST be able to share one marketplace product ID.
- **FR-004**: Card number, rarity, image and outside references MUST be optional.
- **FR-005**: The system MUST store a price as an exact US dollar amount for one variant, effective from a date, and every price MUST record its source. A new price record is needed only when the price differs from the previous one from that source.
- **FR-005a**: The system MUST be able to record, for each variant and source, the date its price was last checked, so an unchanged price can be told apart from an outdated one.
- **FR-006**: The system MUST prevent duplicates of games, sets, products, variants and prices (one price per variant, date and source), so imports and price updates can be safely re-run.

**Collector data**

- **FR-007**: The system MUST store a profile for each collector with a plan, which is "free" unless the system sets it otherwise, and a preferred display currency (USD by default, or VND).
- **FR-008**: A collector MUST be able to have several named portfolios, each containing holdings.
- **FR-009**: A holding MUST record one variant, a whole quantity of at least one, a condition, and a purchase date that defaults to today. The condition of an ungraded card MUST be one of Near Mint, Lightly Played, Moderately Played, Heavily Played or Damaged; holdings of sealed products and graded cards have none.
- **FR-010**: A holding MAY record a cost per unit and an override price. Each one, when present, MUST include both the US dollar and the dong amount and the currency the collector typed, as exact amounts that are never recalculated by the database (D19).
- **FR-011**: A portfolio MUST accept several holdings of the same variant.
- **FR-012**: A collector MUST be able to watch a variant, at most once per variant.
- **FR-013**: Prices, holdings and watches MUST refer to a variant, never only to a product.

**Access and lifecycle**

- **FR-014**: Every kind of record MUST have access rules; anything not explicitly allowed MUST be refused.
- **FR-015**: A collector MUST be able to read and change only their own profile, portfolios, holdings and watches. Signed-out visitors MUST have no access to them.
- **FR-016**: Anyone MUST be able to read the catalog and prices. Only the system's background jobs MUST be able to change them.
- **FR-017**: A collector MUST NOT be able to set or change their own plan.
- **FR-018**: Deleting an account MUST delete that collector's profile, portfolios, holdings and watches.
- **FR-019**: The system MUST refuse to remove a variant that any holding or watch refers to.

**Reproducibility**

- **FR-020**: Every change to the data structure and access rules MUST be a versioned step kept in the project, and the steps MUST build the whole database from empty, including the Pokémon game entry.
- **FR-021**: Automated tests of the access rules, covering two collectors and a signed-out visitor, MUST run on every proposed change.
- **FR-022**: Database passwords and secret keys MUST NOT be stored in the project, only the names of the required settings.

### Key Entities

- **Game**: A trading card game. Only Pokémon at launch.
- **Set**: A release within a game, with a name and release date.
- **Product**: A card or a sealed item belonging to a set. Cards usually have a number, rarity and image.
- **Variant**: A specific version of a product (finish, language, grade). Everything priced, owned or watched is a variant.
- **Price**: The market value in US dollars of a variant from a given date until the next change, from a named source.
- **Price check**: The date a variant's price was last checked with a source.
- **Profile**: A collector's settings: plan and preferred currency. One per account.
- **Portfolio**: A named group of holdings owned by one collector.
- **Holding**: A quantity of a variant in a portfolio, with condition, purchase date, and optional cost and override price.
- **Watch**: A collector's interest in a variant they follow.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In tests with two collectors and a signed-out visitor, 0 attempts to read or change another person's data succeed.
- **SC-002**: 100% of record types have access rules.
- **SC-003**: The complete database can be created from empty with a single operation and no manual edits.
- **SC-004**: Loading the same catalog and price data twice leaves the record counts unchanged.
- **SC-005**: After an account is deleted, 0 records belonging to it remain.
- **SC-006**: The catalog import (C-01) and sign-up (A-01) stories can start without changing any existing structure to fit their first needs.

## Assumptions

- **Out of scope**, each added by its own story with its own change step: exchange rates (P-03), recent searches (C-02), creating the profile and "Main" portfolio at sign-up and blocking unverified users from saving (A-01), account deletion screens (S-01). Also out: any screen, data import or price fetching.
- Converting between currencies, and merging holdings when variant, condition, purchase date and cost all match, are done by the app (P-03, H-02), not by this feature.
- Condition does not change market value, because the chosen price source prices by finish only (D18).
- Only the market price is stored per price record; other figures can be added later.
- Saving only changed prices is done by the daily price job (P-01), and charts repeat the last price across unchanged days (P-04).
- Saving only changes reduces the growth of price history by an amount not yet measured. It is measured after the first real runs, and thinning old data is decided in P-02 if still needed.
- One hosted database serves both preview and production. It is split into two before beta users arrive (Q-02); the split is not part of this feature.
- The planned stack is used. A hosted database account is needed to finish this work, not to start it.
