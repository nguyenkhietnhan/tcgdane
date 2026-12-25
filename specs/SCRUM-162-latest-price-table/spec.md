# Feature Specification: Home and priced Explore load with the full price history

**Feature Branch**: `tickets/SCRUM-162`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "SCRUM-162: Precompute the latest price per card so Home and priced Explore load within 3 s". Analysis: `planning/tickets/SCRUM-162.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Price pages load for every visitor (Priority: P1)

A visitor or signed-in collector opens Home, or Explore filtered to priced cards or sorted by price, and sees the cards instead of an error, however long the price history is.

**Why this priority**: Home is the first page and is broken on the host.

**Independent Test**: With the full price history, open both pages and time the card list.

**Acceptance Scenarios**:

1. **Given** the full catalog and price history, **When** a visitor opens Home, **Then** the recommended cards show, well under 3 seconds.
2. **Given** the same data, **When** a visitor opens `/explore?priced=1&sort=price-desc` or `sort=price-asc`, **Then** the page shows the same cards in the same order as before the change.

### User Story 2 - Prices stay current (Priority: P1)

After any price load (daily job, history backfill, first data load), the filter and the sort use the newest price without a further step.

**Why this priority**: A kept copy that falls behind would order cards by old prices.

**Independent Test**: Save a newer price for a printing and reload the sorted page.

**Acceptance Scenarios**:

1. **Given** a priced card, **When** a newer price is saved, **Then** the price sort uses it.
2. **Given** a priced card, **When** an older history day is loaded, **Then** the sort still uses the newest price.

### Edge Cases

- A printing whose newest checked source has no saved price counts as unpriced.
- Two sources checked on the same day: the first source name wins.
- A corrected price for the same date replaces the old one.
- Removed prices or printings no longer count.
- Prices that existed before the change count as soon as it is applied.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The price filter and price sort MUST use a price kept ready per printing, so their cost does not grow with the price history.
- **FR-002**: That price MUST be the newest saved price of the source checked most recently for the printing (same day: first source name), and MUST record the source.
- **FR-003**: The printing that stands for a card MUST be chosen as before (English first, then Normal, Holofoil, Reverse Holofoil, other finishes, ungraded first; the first of these with a price).
- **FR-004**: The kept price MUST change with every addition, correction or removal of price data, whichever job or load makes it.
- **FR-005**: The kept price MUST be filled from the existing data when the change is applied.
- **FR-006**: Visitors and collectors MUST be able to read kept prices and MUST NOT be able to write them.
- **FR-007**: The amounts, dates, sources and stale marks shown on cards MUST NOT change.
- **FR-008**: Removing a printing MUST remove its kept price.

### Key Entities

- **Latest price**: at most one per printing: the printing, the source and the amount in USD. Derived from the price history and price checks; holds nothing private.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With the full price history (about 7.6 million price points), the card list of Home and priced Explore is read in under 1 second on the development machine, against about 4 seconds before.
- **SC-002**: The priced card list and its order are identical before and after on the same data.
- **SC-003**: After a price load, no further step is needed for the sort to show the new prices.
- **SC-004**: The existing tests and checks pass.

## Assumptions

- The check on the host is the owner's: apply the database change, then redeploy. It is not verified by this ticket (analysis, section 9).
- SCRUM-159 is related and keeps its status.
- No page layout or wording changes.
