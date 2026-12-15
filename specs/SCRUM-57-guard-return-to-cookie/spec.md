# Feature Specification: Guard the return-to cookie delete in sign-up and sign-in

**Feature Branch**: `tickets/SCRUM-57`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "SCRUM-57: [Auth] Guard the return-to cookie delete in sign-up and sign-in. A cookie problem must never turn a successful sign-up or sign-in into an error for the collector."

## Clarifications

### Session 2026-12-16

- Q: Share one helper for both guards, or two short blocks? → A: Two short blocks, one per action (analysis section 9).
- Q: What goes to monitoring on a cookie failure? → A: The error name only; no email, password or provider text.
- Q: Should the sign-in redirect sit inside the guard? → A: No; the redirect stays outside so its intended throw is not reported.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A cookie problem does not break a successful sign-up (Priority: P1)

A visitor signs up with a valid email and password. The account is created. Saving or clearing the remembered "return to" page fails for some reason. The visitor still sees the "check your email" page, not an error.

**Why this priority**: Without this, the account exists but the visitor is told it failed, and a retry says the email is already in use. The visitor is stuck on a confusing path.

**Independent Test**: Make the cookie store fail, submit a valid sign-up, and check the visitor gets the check-email result and one monitoring report with no personal data.

**Acceptance Scenarios**:

1. **Given** a valid sign-up and a cookie store that fails, **When** the visitor submits the form, **Then** the result is the check-email state for their email.
2. **Given** the same failure, **When** the failure is reported to monitoring, **Then** the report holds no email, password or provider text.
3. **Given** the cookie store works, **When** the visitor signs up with or without a return path, **Then** the behaviour is unchanged (cookie saved or cleared, check-email state).

---

### User Story 2 - A cookie problem does not break a successful sign-in (Priority: P2)

A collector signs in with the right credentials. Clearing the old "return to" page fails. The collector is still taken to the page they asked for, or to their portfolio, not to an error page.

**Why this priority**: The collector is already signed in, so showing an error is wrong, but it only happens on the same very unlikely failure.

**Independent Test**: Make the cookie store fail, sign in with valid credentials, and check the collector is redirected as usual and one report is sent with no personal data.

**Acceptance Scenarios**:

1. **Given** a successful sign-in and a cookie store that fails, **When** the collector submits the form, **Then** they are redirected to the requested page or `/portfolio`.
2. **Given** the same failure, **When** it is reported to monitoring, **Then** the report holds no email, password or provider text.
3. **Given** the cookie store works, **When** the collector signs in, **Then** the cookie is cleared and the redirect is as before.

### Edge Cases

- The failure happens when the cookie store is opened, not only when a cookie is written or deleted: both are covered.
- Sign-up with a valid return path (cookie saved) and without one (cookie cleared): both are covered.
- Sign-in redirects by design; the redirect must not be caught or reported as a failure.
- A wrong password, an unverified account or a failed sign-up must behave as today and must not touch the cookie guard.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After a successful sign-up, a failure of the return-path cookie work (opening the store, saving or clearing) MUST NOT change the result: the visitor gets the check-email state.
- **FR-002**: After a successful sign-in, a failure of the return-path cookie clearing MUST NOT stop the redirect to the requested page or `/portfolio`.
- **FR-003**: Each such failure MUST be reported to monitoring once, with the error name only. No email, password or provider text may be sent.
- **FR-004**: When the cookie store works, sign-up and sign-in MUST behave exactly as before.
- **FR-005**: Automated unit tests MUST cover FR-001 to FR-003 for both actions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of tested cookie failures after a successful sign-up, the visitor gets the check-email result.
- **SC-002**: In 100% of tested cookie failures after a successful sign-in, the collector is redirected as usual.
- **SC-003**: No monitoring report from these failures contains the email, the password or provider text.
- **SC-004**: All existing sign-up and sign-in tests still pass.

## Assumptions

- Two short guard blocks are used, one in each action; no shared helper (analysis, section 9).
- Monitoring gets the error name only, as the existing code does.
- The cookie failure is very unlikely; no visitor-facing message is added for it.
- No change to the cookie's name, lifetime or when it is set or cleared.
