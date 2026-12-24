# Feature Specification: Resending the sign-up email always delivers something to a real account

**Feature Branch**: `tickets/SCRUM-157`

**Created**: 2026-12-25

**Status**: Draft

**Input**: SCRUM-157 (bug): "Send the email again" says "A new email is on its way." but no email arrives. See `planning/tickets/SCRUM-157.md`, section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A verified collector who asks again is told by email (Priority: P1)

A collector whose address is already verified (for example, a link was opened earlier) asks for the email again, from "Check your email" or from the expired-link form, and receives a message saying so, with a link to sign in.

**Why this priority**: today nothing is sent although the page says an email is on its way, so the collector waits for nothing.

**Independent Test**: verify an account, ask for the email again, read the inbox.

**Acceptance Scenarios**:

1. **Given** a verified account, **When** the email is asked for again, **Then** one email arrives saying the address is already verified, with a link to the sign-in page, and the page answers as it does today.
2. **Given** a verified account and a mail failure, **When** the email is asked for, **Then** the failure is reported and the page shows the same message as for a failed verification email.

### User Story 2 - Other addresses behave as before (Priority: P2)

**Independent Test**: ask for the email for an unverified and for an unknown address.

**Acceptance Scenarios**:

1. **Given** an unverified account, **When** the email is asked for, **Then** a new verification link arrives.
2. **Given** an address without an account, **When** the email is asked for, **Then** nothing is sent and the on-screen answer is the same.

### Edge Cases

- A second request for the same address within a minute is refused with the wait time.
- The per-client and overall hourly limits apply to the new email too.
- The address is typed with capitals or spaces.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A resend for an already verified account MUST send one email saying the address is already verified, with a link to the sign-in page.
- **FR-002**: That email MUST have its own wording and MUST NOT claim that its link works once or expires.
- **FR-003**: A resend for an unverified account MUST send a new verification link, as today.
- **FR-004**: A resend for an unknown address MUST send nothing and give the same on-screen answer as today.
- **FR-005**: A failed send of the new email MUST be reported and answered like a failed verification email, without personal data in the report.
- **FR-006**: The existing limits MUST apply: one a minute per address, 10 per client in 10 minutes, 200 sent emails an hour in all.
- **FR-007**: The answer for a verified account MUST take no less than 500 ms, the minimum the other two cases already have.
- **FR-008**: The new email MUST go only to the stored account's address, and its link MUST point to the public address of the app.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every resend for an existing account that answers "A new email is on its way." hands exactly one email to the mail service.
- **SC-002**: The on-screen answer is identical for verified, unverified and unknown addresses.

## Assumptions

- This is an unplanned bug: no change to the sprint plan or backlog CSV.
- The cause of the report on the host is **not confirmed**, and delivery there was not checked. Mail settings and the sender domain are host work, outside this change.
- The ticket stays In Testing after the merge until a message is seen arriving on the redeployed host.
- Sign-up itself already says whether an address is in use.
