# Feature Specification: Retry a failed database connection once

**Feature Branch**: `tickets/SCRUM-172` | **Created**: 2027-01-02 | **Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The first visit after a deploy works (Priority: P1)

**Acceptance Scenarios**:

1. **Given** the first connection attempt times out, **When** a page reads data, **Then** a second attempt is made and the page shows.
2. **Given** both attempts fail, **Then** the error is reported as before.

### Edge Cases

- A full pool is not retried.
- A failed statement is never retried.

## Requirements *(mandatory)*

- **FR-001**: A failure to open a database connection for a connection reason MUST be retried once.
- **FR-002**: Statements MUST NOT be repeated.
- **FR-003**: Other errors MUST be reported as before.

## Success Criteria *(mandatory)*

- **SC-001**: One failed connection attempt causes no failed request.
