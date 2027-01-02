# Feature Specification: Account pages in the new design

**Feature Branch**: `tickets/SCRUM-142` | **Created**: 2026-12-23 | **Ticket**: SCRUM-142

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a collector, I want sign-in screens that match the product so that sign-up feels trustworthy.

**Acceptance Scenarios**:

1. **Given** sign-in, sign-up, forgot-password or reset-password, **When** it opens, **Then** it shows a plain panel in the product's colours and controls.
2. **Given** a 360px screen, **When** a page opens, **Then** nothing scrolls sideways.
3. **Given** no Google client id, **When** sign-in or sign-up opens, **Then** no Google button shows.

### Edge Cases

- Field errors are marked in the warning colour; the pages read in dark mode.

## Requirements

- **FR-001**: The four pages MUST use the design tokens in a plain layout.
- **FR-002**: They MUST work at 360px.
- **FR-003**: The Google button MUST show only when a client id is set.

## Success Criteria

- **SC-001**: The four pages look like the rest of the product.

## Assumptions

- No mock was provided. The account page shares the styles and follows.
