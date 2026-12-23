# Feature Specification: Card tile and list row with price, change and add button

**Feature Branch**: `tickets/SCRUM-136` | **Created**: 2026-12-23 | **Ticket**: SCRUM-136

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a collector, I want every card shown the same way so that I can scan prices quickly.

**Acceptance Scenarios**:

1. **Given** a card with a price, **When** its tile shows, **Then** it has image, name, number, set, rarity, price, change with a marker and an add button.
2. **Given** a list row of an owned card, **Then** it also shows the quantity owned.
3. **Given** no image, price or rarity, **Then** a placeholder, a dash and nothing are shown.
4. **Given** a signed-in verified collector, **When** they press +, **Then** one copy is in their default portfolio and the tile says so.
5. **Given** a guest, **When** they press +, **Then** a dialog offers sign-in.

### Edge Cases

- A price older than 48 hours is marked stale.
- A card without printings has no add button.

## Requirements

- **FR-001**: One tile and one row component MUST show the facts above.
- **FR-002**: The rarity "None" MUST never be shown.
- **FR-003**: The add button MUST add to the default portfolio as PRD v4 section 3 says, or say why it cannot.

## Success Criteria

- **SC-001**: The same card reads the same in grid and list.

## Assumptions

- See section 9 of planning/tickets/SCRUM-136.md.

## Clarifications

### Session 2026-12-23

- The add button follows PRD v4 section 3.
