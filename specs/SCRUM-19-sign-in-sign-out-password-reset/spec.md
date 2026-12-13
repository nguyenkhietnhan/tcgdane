# Feature Specification: Sign-in, sign-out, password reset

**Feature Branch**: `tickets/SCRUM-19`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-19 (A-02): As a user, I want to return to my data. Valid credentials land on the dashboard. A wrong password shows a clear error. Reset link by email works and expires. The session persists across reloads." Analysis and agreed decisions: `planning/tickets/SCRUM-19.md` (section 9).

## Clarifications

### Session 2026-12-14

- Q: Where does the user land after setting a new password from a reset link? → A: Signed in on the portfolio page, like the sign-up verification link (A-01), which also signs the user in.
- Q: How long does a session last? → A: Until the user signs out, the session is ended by a password reset, or the auth service expires it. This ticket adds no fixed time limit.
- Q: May a user with an unverified email sign in? → A: No. They see the verify-your-email message with a resend button (analysis section 9); A-01's data-layer rule still holds.
- Q: Does a password reset end the user's other sessions? → A: Yes, all other sessions end; the session that completed the reset stays.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in (Priority: P1)

A user with a verified account opens the sign-in page, enters their email and password, and submits. They arrive at the portfolio page, which is the dashboard until the real dashboard exists.

**Why this priority**: Without sign-in, a user who signed up cannot come back to their data.

**Independent Test**: Sign in with a verified account; the portfolio page opens and the top bar shows the user as signed in.

**Acceptance Scenarios**:

1. **Given** a verified account, **When** the user submits the correct email and password, **Then** they land on the portfolio page, signed in.
2. **Given** a verified account, **When** the user submits a wrong password, **Then** they see one clear error saying the email or password is incorrect, and stay on the sign-in page with the email kept.
3. **Given** an email with no account, **When** the user submits it, **Then** they see the same error as for a wrong password, so the page does not reveal which emails have accounts.
4. **Given** an account whose email is not verified, **When** the user submits the correct credentials, **Then** they are not signed in and see a message to verify their email first, with a button to send the verification email again.
5. **Given** an empty or badly formed email, or an empty password, **When** the user submits, **Then** they see an error on that field.
6. **Given** the service cannot be reached, **When** the user submits, **Then** they see a retryable error and the entered email is kept.
7. **Given** a signed-in user, **When** they open the sign-in page, **Then** they are sent to the portfolio page.

---

### User Story 2 - Stay signed in (Priority: P1)

A signed-in user reloads the page or comes back later in the same browser and is still signed in.

**Why this priority**: The ticket says the session persists across reloads; without it every visit would ask for credentials again.

**Independent Test**: Sign in, reload several pages, and confirm the user is still signed in each time.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they reload any page, **Then** they are still signed in and the top bar shows their account.
2. **Given** a user who closed and reopened the browser, **When** they return (a session has no fixed time limit and lasts until sign-out, a password reset or expiry by the auth service), **Then** they are still signed in.
3. **Given** a session that has expired or been ended, **When** the user opens a page, **Then** they are treated as signed out and no error is shown.

---

### User Story 3 - Sign out (Priority: P2)

A signed-in user opens the account menu and signs out. Their session ends and the app shows the signed-out state.

**Why this priority**: Users on shared devices need to end their session; it is named in the ticket's title.

**Independent Test**: Sign in, choose sign out, reload; the user is signed out.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they choose sign out in the account menu, **Then** the session ends and they land on the home page signed out.
2. **Given** a signed-out user, **When** they use the browser's back button, **Then** no private data is shown without signing in again.

---

### User Story 4 - Reset a forgotten password (Priority: P1)

A user who forgot their password asks for a reset link by email, opens it, chooses a new password, and signs in with it.

**Why this priority**: A forgotten password otherwise locks the user out of their data for good.

**Independent Test**: Request a reset for a verified account, open the emailed link, set a new password, and sign in with it.

**Acceptance Scenarios**:

1. **Given** a user on the sign-in page, **When** they choose "forgot password" and enter their email, **Then** they see a neutral message that a link was sent if an account exists, and the same message appears for an email with no account.
2. **Given** a reset email, **When** the user opens the link within one hour, **Then** they see a form to set a new password.
3. **Given** the new-password form, **When** the user submits a password of at least 8 characters, **Then** the password changes, the user's other sessions end, and the user stays signed in on this browser and is sent to the portfolio page.
4. **Given** the new-password form, **When** the user submits a password shorter than 8 characters, **Then** they see the same weak-password error as sign-up and the link stays valid.
5. **Given** a reset link older than one hour, or one already used, **When** the user opens it, **Then** they see a clear message that the link is no longer valid and a way to request a new one.
6. **Given** a reset was requested less than a minute ago, **When** the user asks again, **Then** they see a short wait message instead of a second email.
7. **Given** the old password, **When** the reset has completed, **Then** signing in with the old password fails and the new password works.

---

### Edge Cases

- Wrong-password and unknown-email errors, and the reset request response, must not reveal whether an email has an account.
- A reset link opened while another user is signed in must act on the link's account, not the signed-in one.
- A reset link opened on a different browser than the one that asked for it still works.
- Repeated failed sign-ins show the same error each time; limiting attempts is left to the auth service's own limits.
- The user is told clearly when the email service is slow or fails; no account data is lost.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to sign in with email and password on a sign-in page reachable from the top bar.
- **FR-002**: After a successful sign-in the system MUST send the user to the portfolio page.
- **FR-003**: A wrong password or an unknown email MUST show the same clear error, with the entered email kept.
- **FR-004**: A user whose email is not verified MUST NOT be signed in, and MUST see a message to verify their email with a way to resend the verification email.
- **FR-005**: The system MUST validate the sign-in fields (email format, password present) and show field errors.
- **FR-006**: The system MUST keep a user signed in across page reloads and browser restarts until sign-out, a password reset or expiry by the auth service, and refresh the session without user action.
- **FR-007**: Users MUST be able to sign out from the account menu, which ends the session.
- **FR-008**: The top bar MUST show a sign-in item when signed out and the account menu with sign-out when signed in.
- **FR-009**: Users MUST be able to request a password reset link by email, with a response that does not reveal whether the account exists.
- **FR-010**: A reset link MUST be valid for one hour and usable once; an expired or used link MUST show a clear message and a way to request a new link.
- **FR-011**: A reset MUST let the user set a new password that follows the same rules as sign-up (at least 8 characters), after which the old password no longer works, the user's other sessions end and the current one stays signed in.
- **FR-012**: Reset requests MUST be limited to one per minute per account, with a short wait message.
- **FR-013**: A signed-in user opening the sign-in or forgot-password page MUST be sent to the portfolio page.
- **FR-014**: Network or service failures MUST show a retryable error without losing entered email.
- **FR-015**: No passwords, tokens or personal data may be written to logs, error monitoring or the repository.

### Key Entities

- **Session**: proof that a user is signed in on one browser; lasts until sign-out, expiry or password reset.
- **Account**: the existing user with email, password and verified state (from sign-up).
- **Reset link**: a single-use, one-hour link sent to the account's email.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user with a verified account can sign in and reach the portfolio page in under 30 seconds.
- **SC-002**: 100% of wrong-password and unknown-email attempts show the same message.
- **SC-003**: A signed-in user stays signed in through at least 10 consecutive page reloads.
- **SC-004**: A user can complete a password reset, from request to signing in with the new password, in under 3 minutes.
- **SC-005**: 100% of expired or already-used reset links show a clear message and a way to request a new one.

## Assumptions

- The sign-up feature (SCRUM-18) is in place: accounts, verification, resend, minimum password length and the one-email-a-minute limit.
- The dashboard does not exist yet; the portfolio page stands in for it (analysis, section 9).
- Email and password is the only method (PRD D16); Google and Apple sign-in are out of scope.
- Analytics events are skipped because no analytics tool exists, as in sign-up.
- The hosted Supabase project's reset redirect address and email template are set by the owner by hand; the build and tests do not depend on it.
- Guest browsing and the sign-in prompt on gated actions belong to A-03, not this ticket.
