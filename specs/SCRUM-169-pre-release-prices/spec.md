# Feature Specification: Chart starts at the set's release

**Feature Branch**: `tickets/SCRUM-169` | **Created**: 2027-01-02 | **Status**: Draft

**Input**: SCRUM-169; `planning/tickets/SCRUM-169.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A chart of prices since release (Priority: P1)

A collector sees a card's price history since its set was released, not the pre-release prices that flatten it.

**Acceptance Scenarios**:

1. **Given** a card with prices from before its set's release, **When** All is picked, **Then** the first day shown is the release date.
2. **Given** the same card, **Then** lowest and highest come from the shown days only.
3. **Given** a set with no release date, **Then** the full history shows.

### Edge Cases

- A price saved before release and unchanged at release counts from the release day.
- A range reaching back before the first shown day says "not enough history".
- A set not yet released has "not enough history".

## Requirements *(mandatory)*

- **FR-001**: The card chart MUST NOT show a day before the set's release date.
- **FR-002**: Lowest, highest, first and last in the summary MUST come from shown days.
- **FR-003**: Without a release date the chart MUST behave as before.
- **FR-004**: No stored price is changed or deleted; current price, 24h change, dashboard, search and Explore are unchanged.

## Success Criteria *(mandatory)*

- **SC-001**: For a card with pre-release prices, the All summary's first date is the release date or later.

## Assumptions

- The release date is the one stored with the set.
