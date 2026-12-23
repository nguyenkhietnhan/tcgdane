# Feature Specification: Analytics events

**Feature Branch**: `tickets/SCRUM-143` | **Created**: 2026-12-23 | **Ticket**: SCRUM-143

## User Scenarios & Testing

### User Story 1 (Priority: P2)

As the owner, I want page views and key actions measured so that I can see how the product is used.

**Acceptance Scenarios**:

1. **Given** a vendor is present, **When** a visitor opens a page, searches, adds a card or signs up with email, **Then** one event is handed to it through the wrapper.
2. **Given** any event, **When** it is handed over, **Then** it holds no query text, email, collection id or other personal data.

### Edge Cases

- Without a vendor nothing is sent; a failing vendor does not break a page.

## Requirements

- **FR-001**: Page views, search, add and email sign-up MUST go through one wrapper.
- **FR-002**: Events MUST carry no personal data.
- **FR-003**: The vendor MUST be attachable at deploy without changing the call sites.

## Success Criteria

- **SC-001**: Attaching a vendor is one function.

## Assumptions

- A Google sign-up cannot be told from a sign-in here, so it is not counted as sign-up.
