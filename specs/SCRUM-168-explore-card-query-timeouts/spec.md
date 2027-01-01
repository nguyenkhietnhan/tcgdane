# Feature Specification: Explore and card page within the time limit

**Feature Branch**: `tickets/SCRUM-168`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "SCRUM-168: Database queries hit the statement timeout on the host (Explore and card page)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Searching cards in Explore answers in time (Priority: P1)

A visitor types a card name or number in Explore or in the search box and gets the matching cards, not an error.

**Why this priority**: The host's log shows bursts of cancelled searches; Explore is a main page.

**Independent Test**: On the full catalog, compare the database work and time of a text search before and after, and the list of cards returned.

**Acceptance Scenarios**:

1. **Given** the full catalog, **When** a visitor searches a text, **Then** the same cards come back in the same order as before, with clearly less database work.
2. **Given** a text with capitals, accents, a curly apostrophe, `%` or `_`, **When** it is searched, **Then** it matches as before.
3. **Given** a card or set added or renamed by the catalog import, **When** it is searched, **Then** the new name matches with no extra step.

### User Story 2 - The card page answers in time (Priority: P1)

A visitor opens a card with a long price history and sees its prices and chart, not an error.

**Why this priority**: The card page failed once on the host; its cost grows every day.

**Independent Test**: On the full history, check how the saved prices of one printing are read and that the page shows the same values.

**Acceptance Scenarios**:

1. **Given** a printing with hundreds of saved days, **When** its card page is read, **Then** the history is read without one scattered disk read per saved day.
2. **Given** any card, **When** its page is opened, **Then** prices, change, dates and chart are as before.

### Edge Cases

- A price saved recently, before the database's housekeeping has caught up, is still shown (it may just be read more slowly).
- A card without a number or a price, and a search that matches nothing, behave as before.
- Several requests at once on a small server: each needs less work; no promise is made for any load.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Text search (Explore and the search box) MUST NOT rework every card's and set's name on each request.
- **FR-002**: The prepared form of a name MUST follow every insert and rename by itself, whichever way the row is written.
- **FR-003**: Search results, their order and the matching rules MUST be unchanged.
- **FR-004**: The price history of one printing MUST be readable without visiting the scattered storage of each saved price.
- **FR-005**: Prices, their sources, dates and the chart MUST be unchanged, and no saved price may be lost or altered.
- **FR-006**: Visitors and collectors MUST keep the same rights as before: they read catalog and prices and write neither.
- **FR-007**: Applying the change to a database with data MUST NOT keep catalog pages locked while the price history is reorganised.
- **FR-008**: The 3-second visitor limit MUST stay.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On the full catalog, a text search takes at most half the database time it took before.
- **SC-002**: Reading one printing's saved prices touches at least 90% fewer storage pages on a maintained database.
- **SC-003**: Every existing search, price and access test passes unchanged in what it expects.
- **SC-004**: After the owner applies the change on the host, its runtime log shows no cancelled Explore search or card page query in normal use.

## Assumptions

- The cause of the log errors is inferred: the exact requests are not known.
- Explore without a text, and the rarity list, are not changed (about 0.1 s locally).
- The owner applies the change to the host database before redeploying; SC-004 is checked then.
- No change to the price, import or data-load jobs.
