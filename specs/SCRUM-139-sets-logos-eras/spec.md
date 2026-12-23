# Feature Specification: Sets list and set page with logos and eras

**Feature Branch**: `tickets/SCRUM-139` | **Created**: 2026-12-23 | **Ticket**: SCRUM-139

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a collector, I want to browse sets with logos so that I can find a set quickly.

**Acceptance Scenarios**:

1. **Given** imported sets, **When** Sets opens, **Then** they are grouped by era with logo, name, code, card count and release date, eras and sets newest first.
2. **Given** a set, **When** it opens, **Then** a header shows its logo, era, name, code and date, above its cards as tiles with price, change and add.

### Edge Cases

- A set without a logo shows its name in the logo's place; without a date the date is left out.
- A set without an era is listed under "Other", placed by its own date.
- An era that continues on the next page shows its heading again.
- An empty set says it has no cards; a bad page or unknown set is not found.

## Requirements

- **FR-001**: The catalog MUST keep each set's era from the source; an import without one keeps the stored era.
- **FR-002**: Sets MUST be grouped by era, 24 to a page, eras ordered by their newest set.
- **FR-003**: Each set entry MUST show logo (our copy only), name, code, card count and release date.
- **FR-004**: The set page MUST show the header and the cards in number order, 24 to a page, as shared card tiles.

## Success Criteria

- **SC-001**: A visitor finds a set by its era and logo without opening another set first.

## Assumptions

- Section 9 of `planning/tickets/SCRUM-139.md` is agreed. Existing sets show "Other" until the catalog is imported again.

## Clarifications

### Session 2026-12-23

- Q: Where does the era come from? → A: The catalog source's series name.
