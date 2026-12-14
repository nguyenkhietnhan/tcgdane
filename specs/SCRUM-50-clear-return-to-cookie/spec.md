# Feature Specification: Clear the return-to cookie when sign-up or sign-in has no return path

**Feature Branch**: `tickets/SCRUM-50`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-50: Clear the return-to cookie when sign-up or sign-in has no return path" (Jira SCRUM-50, analysis in `planning/tickets/SCRUM-50.md`)

## Clarifications

### Session 2026-12-14

- Q: Clear the return path on every sign-up attempt, or only a successful one? → A: Only a successful sign-up; failures leave it unchanged (analysis section 9).
- Q: Clear on every successful sign-in, or only when no return path is posted? → A: Every successful sign-in, before redirecting (analysis section 9).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Verification lands on the right page after a later sign-up (Priority: P1)

A visitor started sign-up from a sign-in prompt, so the app remembered the page they came from. They did not verify their email. Later, in the same browser, they sign up again from a place with no return path. When they open the verification link, they land on the default page, not the old page.

**Why this priority**: This is the first stale-state case in the ticket.

**Independent Test**: Sign up with a return path, then sign up again without one, then open the verification link in the same browser. The visitor lands on `/?verified=1`.

**Acceptance Scenarios**:

1. **Given** a remembered return path from an earlier unverified sign-up, **When** the visitor completes a new sign-up that has no valid return path, **Then** the remembered path is removed.
2. **Given** a new sign-up that has an invalid return path (for example an external address), **When** it completes, **Then** the remembered path is removed, as if no path was given.
3. **Given** a new sign-up with a valid return path, **When** it completes, **Then** the path is remembered and verification still sends the visitor to it.
4. **Given** a sign-up that fails (validation error, duplicate email, provider error), **When** the result is shown, **Then** any remembered path stays as it was.

---

### User Story 2 - Verification lands on the right page after a normal sign-in (Priority: P1)

A visitor started sign-up with a return path, did not verify, then signed in normally (for example with another account). Their remembered path is cleared, so a later verification link in that browser leads to the default page.

**Why this priority**: This is the second stale-state case in the ticket.

**Independent Test**: Sign up with a return path, sign in successfully, then open a verification link in the same browser. The visitor lands on `/?verified=1`.

**Acceptance Scenarios**:

1. **Given** a remembered return path, **When** the visitor signs in successfully, **Then** the remembered path is removed and they are sent to their destination as before.
2. **Given** a remembered return path, **When** a sign-in fails (wrong password) or the account is not verified, **Then** the remembered path stays.

### Edge Cases

- No remembered path exists when signing up or in: nothing changes, no error.
- The remembered path expires after one hour on its own: unchanged.
- A sign-in that carries a valid return path also removes the remembered path, since the visitor is signed in and the path in the sign-in form decides where they go.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A sign-up that succeeds without a valid return path MUST remove an existing remembered return path.
- **FR-002**: A sign-up that succeeds with a valid return path MUST remember it as before.
- **FR-003**: A failed sign-up MUST leave the remembered return path unchanged.
- **FR-004**: A successful sign-in MUST remove an existing remembered return path before sending the visitor on.
- **FR-005**: A failed or unverified sign-in MUST leave the remembered return path unchanged.
- **FR-006**: Unit tests MUST cover FR-001, FR-002 and FR-004 (and FR-003, FR-005).

### Key Entities

- **Remembered return path**: the internal page a visitor came from, kept in the browser for up to one hour until verification.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a sign-up without a return path, 100% of later verification links opened in the same browser land on the default page.
- **SC-002**: After a successful sign-in, 100% of later verification links opened in the same browser land on the default page.
- **SC-003**: Existing sign-up, sign-in and verification tests stay green.

## Assumptions

- Only the success paths change; failure paths leave the remembered path alone (analysis section 9, auto-accepted).
- A successful sign-in always clears the remembered path (analysis section 9, auto-accepted).
- Verification behaviour in the confirm route is unchanged and already covered by its tests.
- No browser test is required; unit tests are enough.
