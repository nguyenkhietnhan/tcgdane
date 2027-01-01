# Feature Specification: Count Google sign-ups

**Feature Branch**: `tickets/SCRUM-151`

**Created**: 2027-01-02

**Status**: Draft

**Input**: SCRUM-151; agreed requirements in `planning/tickets/SCRUM-151.md` section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A new account made with Google is counted (Priority: P1)

The owner sees every new account in the sign-up count, whichever way it was made.

**Why this priority**: Without it the count is too low.

**Independent Test**: Make a new account with Google and check that one sign-up is counted.

**Acceptance Scenarios**:

1. **Given** no account for a Google address, **When** the visitor continues with Google, **Then** one `sign_up` event is recorded.
2. **Given** an existing account (made with Google or email), **When** the visitor continues with Google, **Then** no `sign_up` event is recorded.
3. **Given** the event was recorded, **When** the page is reloaded, **Then** nothing more is recorded.

### Edge Cases

- A cancelled or failed Google return records nothing.
- A return address that already has a query or fragment keeps it.
- Without an analytics website ID nothing is sent.
- A hand-typed marker adds one count; this is accepted.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A Google sign-in that creates an account MUST record exactly one `sign_up` event.
- **FR-002**: A Google sign-in to an existing account MUST record none.
- **FR-003**: The event MUST carry no personal data.
- **FR-004**: The marker that signals a new account MUST be removed from the address after the event, leaving the rest of the address as it was.
- **FR-005**: Where a visitor lands after signing in MUST stay the same as today.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: One new account made with Google adds exactly 1 to the sign-up count; a returning sign-in adds 0.
- **SC-002**: The recorded event holds no name, address or account identifier.

## Assumptions

- The sign-in library reports which Google sign-in created an account.
- A real Google round trip cannot be automated; tests cover the parts on our side.
- The production Google client is set by the owner and does not block this work.
