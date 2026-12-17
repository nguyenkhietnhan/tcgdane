# Feature Specification: History snapshots and stale badge

**Feature Branch**: `tickets/SCRUM-26`

**Created**: 2026-12-17

**Status**: Draft

**Input**: SCRUM-26 (P-02). "As a user, I want to trust price freshness." A daily snapshot per variant is stored from day one; the UI shows "last updated" date; a "stale" badge shows if the price is older than 48 hours; items without a price show "insufficient data". Analysis: `planning/tickets/SCRUM-26.md`.

## User Scenarios & Testing *(mandatory)*

The user is a collector, signed in or not, looking at a card.

### User Story 1 - See when each price was last updated (Priority: P1)

On a card page, the Prices section says for every variant of the card when its price was last updated, so the collector knows how current it is.

**Why this priority**: Without the date a price cannot be trusted, and price amounts (P-04) depend on it.

**Independent Test**: Open the page of a card whose variants have saved prices of known dates.

**Acceptance Scenarios**:

1. **Given** a variant whose price was last checked against source data of 16 December 2026, **When** the card page is opened, **Then** the Prices section shows that variant with "Last updated Dec 16, 2026".
2. **Given** a card with several variants checked on different dates, **When** the card page is opened, **Then** each variant shows its own date.
3. **Given** a variant whose price has not changed for weeks but was checked today, **When** the card page is opened, **Then** the date is today's check date and there is no "Stale" badge.

---

### User Story 2 - Be warned when a price is old (Priority: P2)

A price older than 48 hours is marked "Stale".

**Why this priority**: The source and the daily job can fail; an old price must not look current.

**Independent Test**: Open the page of a card with a variant last checked several days ago.

**Acceptance Scenarios**:

1. **Given** a variant whose price is older than 48 hours, **When** the card page is opened, **Then** a "Stale" badge shows next to its "Last updated" date.
2. **Given** a variant whose price is 48 hours old or less, **When** the card page is opened, **Then** no "Stale" badge shows.
3. **Given** a healthy daily price feed, including a run that starts some hours late, **When** the card page is opened at any time, **Then** no variant is marked stale.

---

### User Story 3 - Know when there is no price (Priority: P3)

A variant with no price says "Insufficient data".

**Why this priority**: A blank would look like a fault.

**Independent Test**: Open the page of a card with a variant that never got a price.

**Acceptance Scenarios**:

1. **Given** a variant that never got a price, **When** the card page is opened, **Then** its line shows "Insufficient data", with no date and no badge.
2. **Given** a card with priced and unpriced variants, **When** the card page is opened, **Then** each variant shows its own state.
3. **Given** a card with no variants, **When** the card page is opened, **Then** the Prices section shows "Insufficient data".

### Edge Cases

- Graded and non-English variants get no price from the daily job, so they show "Insufficient data".
- A variant with prices from more than one source shows the newest check date.
- A data date later than the current time is not stale.
- A variant that stopped having a price at the source keeps its last date and becomes stale.
- If prices cannot be read, the page shows the existing error page; it never claims "Insufficient data" for a failed read.
- The age is judged when the page is requested, not when the app was built.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST keep a price history per variant from the first day of the daily price job: a price is stored with its date whenever it changes and applies until the next one, and the latest date it was checked is recorded. No history is deleted or thinned.
- **FR-002**: The card page MUST show a Prices section with one line per variant (finish, language and grade), replacing the "Prices coming soon" text.
- **FR-003**: For a variant with a price, the line MUST show "Last updated" and the date of the source data it was last checked against, as a date without a time (for example "Last updated Dec 16, 2026"). With several sources, the newest date.
- **FR-004**: A "Stale" badge MUST show next to the date when more than 48 hours have passed since 20:00 UTC of that date (about when the source publishes).
- **FR-005**: A variant with no price MUST show "Insufficient data".
- **FR-006**: The section MUST NOT show price amounts, currency or charts; those belong to P-04.
- **FR-007**: The information MUST be visible without signing in.

### Key Entities

- **Price point**: one variant's market price from one source, valid from its date. Exists since P-01.
- **Price check**: the latest source data date on which a source gave a price for a variant. Exists since P-01.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the variants on a card page show exactly one of: a last updated date, a date with a "Stale" badge, or "Insufficient data".
- **SC-002**: With a daily run that starts no more than 20 hours late, no variant is ever shown as stale.
- **SC-003**: A price that missed a daily update is shown as stale within 48 hours of its data being published.

## Assumptions

- Daily snapshots are already saved by P-01 (SCRUM-25); this ticket changes no stored data.
- Price amounts and charts are P-04, prices in search rows P-05, portfolio value D-01.
- "Item" in the acceptance criteria means a variant, since prices attach to variants.
- Thinning old history is revisited only if the database nears the free-tier size limit.
