# Feature Specification: Email sign-up, verification, default Main

**Feature Branch**: `tickets/SCRUM-18`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "SCRUM-18 (A-01): As a visitor, I want to create an account so my collection is saved. Sign-up with email and password. A verification email is sent and unverified users cannot save data. A default portfolio "Main" is created automatically. Errors are shown for a duplicate email and weak password." Analysis and agreed decisions: `planning/tickets/SCRUM-18.md` (section 9).

## Clarifications

### Session 2026-12-12

- Q: How long is the cooldown between requests for a new verification email? → A: 60 seconds, shown to the user as a countdown message.
- Q: Does opening a valid verification link also sign the user in? → A: Yes. The link starts a session, so the user lands on the home page signed in with a confirmation message. Separate sign-in is A-02.
- Q: What does this ticket guarantee for unverified users who can sign in? → A: Only that the data layer refuses their saves. Whether the sign-in screen (A-02) admits unverified users is decided there; the refusal rule holds either way.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create an account (Priority: P1)

A visitor opens the sign-up page, enters an email address and a password, and submits. They are told to check their email for a verification message.

**Why this priority**: Nothing a user owns can be saved without an account.

**Independent Test**: Submit a new email and a valid password; the confirmation message appears and a verification email is sent.

**Acceptance Scenarios**:

1. **Given** a visitor with an unused email, **When** they submit a valid email and a password of at least 8 characters, **Then** an account is created, a verification email is sent, and the page tells them to check their email.
2. **Given** an email that already has an account, **When** a visitor submits it, **Then** they see an error that the email is already in use, and no second account or email is created.
3. **Given** a password shorter than 8 characters, **When** a visitor submits it, **Then** they see an error that the password is too weak, and no account is created.
4. **Given** an invalid email format, **When** a visitor submits, **Then** they see an error on the email field.
5. **Given** the service cannot be reached, **When** a visitor submits, **Then** they see a retryable error and the entered email is kept.

---

### User Story 2 - Verify the email address (Priority: P1)

A new user opens the link in the verification email. A result page says whether it worked. If the link has expired or was already used, the page says so and offers to send a new email.

**Why this priority**: Verification is what allows a user to save data.

**Independent Test**: Open a valid link, then open it again, then open an expired one; each shows the right message.

**Acceptance Scenarios**:

1. **Given** a valid link, **When** the user opens it, **Then** the address is marked verified, the user is signed in, and lands on the home page with a confirmation message.
2. **Given** an expired or already used link, **When** the user opens it, **Then** the page says so and offers a way to request a new email.
3. **Given** a user who did not get the email, **When** they ask for it again, **Then** a new email is sent, and repeated requests within 60 seconds are refused with a message saying when they can try again.

---

### User Story 3 - Unverified users cannot save data (Priority: P1)

Until the address is verified, any attempt to save data (portfolios, holdings, watches) is refused, whatever the screen does.

**Why this priority**: It is an explicit acceptance criterion and protects data quality.

**Independent Test**: With an unverified account, try to write each kind of data and see it refused; verify the account and see the same writes succeed.

**Acceptance Scenarios**:

1. **Given** an unverified user, **When** they try to create, change or delete a portfolio, holding or watch, **Then** the change is refused and nothing is stored.
2. **Given** a verified user, **When** they do the same, **Then** it works, for their own data only.

---

### User Story 4 - A default portfolio "Main" exists (Priority: P1)

Every new account has a portfolio named "Main" without the user doing anything.

**Why this priority**: The add flow assumes a portfolio exists (PRD section 15, item 5).

**Independent Test**: Create an account and check that exactly one portfolio named "Main" belongs to it.

**Acceptance Scenarios**:

1. **Given** a new sign-up, **When** the account is created, **Then** one portfolio named "Main" and one profile (free plan, USD) belong to it.
2. **Given** a failure while creating "Main", **When** sign-up runs, **Then** no account is left half-created.

---

### User Story 5 - Reach sign-up from the shell (Priority: P2)

The top bar's sign-in item, now shown as unavailable, leads to the sign-up page. Full sign-in stays in A-02.

**Why this priority**: Users need a way in, but the page also works from its address.

**Independent Test**: Signed out, the top bar and mobile menu link to sign-up.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the top bar or mobile menu, **Then** there is a visible link to sign up.

### Edge Cases

- Two sign-ups with the same email at the same moment: one succeeds, the other shows the duplicate error.
- Email addresses that differ only in letter case count as the same address.
- The user closes the tab before verifying: the account stays unverified and can request a new email.
- Password or email must never appear in error reports or logs.
- A verified user with no "Main" must not occur; the account and "Main" are created together.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Visitors MUST be able to sign up with an email address and a password (email only, PRD D16).
- **FR-002**: The system MUST send a verification email on sign-up.
- **FR-003**: The system MUST refuse every save of portfolio, holding and watch data from a user whose email is not verified, enforced in the data layer and not only on screen.
- **FR-004**: An unverified user MUST NOT be able to save, whether or not they hold a session. Sign-in screens are A-02.
- **FR-005**: The system MUST create a profile and one portfolio named "Main" together with each new account, atomically.
- **FR-006**: The system MUST reject a password shorter than 8 characters with a clear error, in the form and on the server.
- **FR-007**: The system MUST show an "already in use" error for an email that has an account, including when the service hides it by default.
- **FR-008**: The system MUST show a validation error for a malformed email.
- **FR-009**: The verification link MUST lead to a page showing success, expired or already-used, and success MUST sign the user in and land on the home page with a confirmation message.
- **FR-010**: Users MUST be able to request a new verification email, with a 60-second cooldown between requests.
- **FR-011**: The top bar and mobile menu MUST link signed-out visitors to sign-up.
- **FR-012**: Errors MUST be reported to monitoring without the email or password.
- **FR-013**: Each user MUST see only their own data (existing isolation rules stay in force).

### Key Entities

- **Account**: an email and password identity with a verified or unverified state.
- **Profile**: one per account; plan (free) and currency (USD).
- **Portfolio**: belongs to an account; every account starts with one named "Main".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can finish sign-up in under 1 minute, excluding the time to open the email.
- **SC-002**: 100% of new accounts have exactly one portfolio named "Main".
- **SC-003**: 0 save attempts by unverified accounts succeed, across all three kinds of data.
- **SC-004**: Duplicate email and weak password each show a specific error message in 100% of attempts.
- **SC-005**: No email address or password appears in monitoring reports.

## Assumptions

- Supabase Auth is the identity provider (PRD section 12); the hosted project, email sender, redirect URLs and confirmation setting are manual owner steps listed in the pull request.
- "Weak password" means fewer than 8 characters; no further complexity rules.
- Revealing that an email has an account is accepted for the MVP, as the ticket asks.
- The `sign_up` analytics event (PRD section 13) is skipped because no analytics tool exists yet.
- Sign-in, sign-out and password reset belong to A-02; account deletion to S-01.
- Database tests run in the `database` CI job, since Docker is not installed locally.
