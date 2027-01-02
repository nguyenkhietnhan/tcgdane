# Feature Specification: Explore: all cards with filters, sort, pages and grid or list

**Feature Branch**: `tickets/SCRUM-137` | **Created**: 2026-12-23 | **Ticket**: SCRUM-137

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a collector, I want to browse all cards with filters so that I can find what I need.

**Acceptance Scenarios**:

1. **Given** the catalog, **When** Explore opens, **Then** it shows the result count and the first 24 cards, newest set first.
2. **Given** filters, **When** they are applied, **Then** only matching cards show and the page returns to 1.
3. **Given** more than 24 results, **When** Next is pressed, **Then** the second page shows with the same filters.
4. **Given** the list view, **Then** each row shows the card and, for a signed-in collector, the quantity owned.

### Edge Cases

- No matches shows an empty state with a way to clear the filters.
- A guest does not get the ownership filters.
- A page past the end is not found.

## Requirements

- **FR-001**: Filters MUST be name or number, set, rarity, has price, owned or not owned, has manual price.
- **FR-002**: Sort, result count, pages and a grid or list toggle MUST exist.
- **FR-003**: Results MUST show in under 1 second locally.
- **FR-004**: A browser test MUST cover a filter and a page change.

## Success Criteria

- **SC-001**: A collector narrows 20,000 cards to the one they want without leaving the page.

## Assumptions

- See section 9 of planning/tickets/SCRUM-137.md.

## Clarifications

### Session 2026-12-23

- No open questions.
