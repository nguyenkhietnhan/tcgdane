# Feature Specification: Collections and holdings tables

**Feature Branch**: `tickets/SCRUM-141` | **Created**: 2026-12-23 | **Ticket**: SCRUM-141

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a collector, I want to see my collections, holdings and value over time so that I know how I am doing.

**Acceptance Scenarios**:

1. **Given** collections, **When** Portfolio opens, **Then** a table shows each one's items, value and profit/loss, with create, rename and delete, and no delete for "Main".
2. **Given** a collection, **When** it opens, **Then** a table shows its holdings with edit and remove.
3. **Given** holdings, **When** Portfolio opens, **Then** the value chart shows, in the chosen currency.

### Edge Cases

- A holding without a price shows a dash, is left out of profit/loss, and a note says so.
- Without a VND rate no figures are converted.
- On a phone each row reads as labelled lines.

## Requirements

- **FR-001**: Collections MUST be a table with items, value and profit/loss, with create, rename and delete except deleting "Main".
- **FR-002**: Holdings MUST be a table with edit and remove.
- **FR-003**: The value chart MUST stay on the Portfolio page, and every figure MUST follow the chosen currency.
- **FR-004**: A missing price MUST show a dash, be left out of profit/loss and be noted.

## Success Criteria

- **SC-001**: A collector compares collections without opening them.

## Clarifications

### Session 2026-12-23

- Q: What counts as "items"? -> A: The number of holdings, as shown today.
