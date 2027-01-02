# Feature Specification: Redirects use the site's public address

**Feature Branch**: `tickets/SCRUM-155`

**Created**: 2026-12-25

**Status**: Draft

**Input**: SCRUM-155 (Bug): behind the host's proxy, the links in the verification and password reset emails send the browser to `https://0.0.0.0:3000`, a dead page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Finish sign-up from the email link (Priority: P1)

A new collector clicks the verification link and lands on the public site, signed in.

**Why this priority**: every new sign-up on the host currently ends on a dead page.

**Independent Test**: open a verification link on a server that sees a different internal address, and check where the browser is sent.

**Acceptance Scenarios**:

1. **Given** a new account with a saved return path and a server whose internal address differs from the public one, **When** the collector opens the verification link, **Then** they are sent to that path on the public address, with a session.
2. **Given** no valid saved return path, **When** they open the link, **Then** they are sent to the home page with the verified notice on the public address.
3. **Given** a bad, expired or used verification link, **When** it is opened, **Then** they are sent to the sign-up page with the link error on the public address.

### User Story 2 - Reset a password from the email link (Priority: P1)

**Why this priority**: the reset link has the same fault and there is no easy workaround for a forgotten password.

**Independent Test**: open a reset link the same way.

**Acceptance Scenarios**:

1. **Given** a live reset link, **When** it is opened, **Then** the collector is sent to the new-password page on the public address.
2. **Given** a bad, expired or used reset link, **When** it is opened, **Then** they are sent to the forgot-password page with the link error on the public address.

### User Story 3 - Signed-in collector opens a sign-in page (Priority: P2)

**Why this priority**: same fault, met less often.

**Independent Test**: open the sign-in page with a session.

**Acceptance Scenarios**:

1. **Given** a signed-in collector, **When** they open the sign-in or forgot-password page, **Then** they are sent to the requested internal path, else the portfolio page, on the public address.

### Edge Cases

- A return path that is not internal is ignored, as today.
- A visitor who opens the site at another address than the configured public one is moved to the public one by these redirects.
- With no public address configured on a production server, sign-in does not work; no other address is guessed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every redirect made after an email link (success, reset, failure) MUST point to the configured public address of the site.
- **FR-002**: The redirect that turns a signed-in collector away from the sign-in pages MUST point to the configured public address.
- **FR-003**: No redirect address may be taken from the address the server received the request on, or from forwarded headers.
- **FR-004**: Paths, return-path checks, session and reset cookies MUST behave as they do today.
- **FR-005**: Automated tests MUST check the full redirect address for the verified, reset, failed and signed-in cases when the server sees an internal address.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the redirects in the scenarios above land on the public address.
- **SC-002**: A new collector reaches the site signed in with one click on the email link.

## Assumptions

- The public address is already a required setting (`APP_URL` or `AUTH_URL`); the emailed links use it.
- Checking on the host is an owner step after merge.
