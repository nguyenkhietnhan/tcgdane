# Feature Specification: No "24h change" across unchecked days

**Feature Branch**: `tickets/SCRUM-150`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "SCRUM-150: 24h change can compare with a price from months ago when days were never checked". Analysis: `planning/tickets/SCRUM-150.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A one-day change is only a one-day change (Priority: P1)

A visitor reading a card's "24h change", or the change on a tile, list row or search row, sees a figure only when the previous day's price is known.

**Why this priority**: A long-term move read as a one-day move misleads.

**Independent Test**: Give a card a price long ago and a new price on a day whose previous day was never checked; read the change.

**Acceptance Scenarios**:

1. **Given** the latest checked day follows an unchecked day, **When** the card is shown anywhere, **Then** no 24h change is shown (a dash on the card page) and the price still shows.
2. **Given** the previous day was checked and the price did not change, **When** the card is shown, **Then** the change is zero.
3. **Given** the previous day has its own saved price, **When** the card is shown, **Then** the change compares with it.

### Edge Cases

- A day before the first recorded run counts as checked, as on the chart; so does every day when no run is recorded.
- A day whose run had a failure is not recorded and counts as unchecked unless a price was saved on it.
- A history that does not reach the previous day shows no change, as before.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The 24h change MUST be absent when the previous day of the latest checked day is unchecked, by the same rule as the price chart.
- **FR-002**: The card page, card tiles, list rows and search rows MUST follow FR-001.
- **FR-003**: Current prices, stale marks and the chart MUST NOT change.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No shown 24h change compares with a price across an unchecked previous day.
