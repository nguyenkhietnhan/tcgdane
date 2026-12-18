# Feature Specification: Fix the prerender error on the portfolio page

**Feature Branch**: `tickets/SCRUM-85`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "SCRUM-85 [Portfolio] Dev server logs a Date.now() prerender error on /portfolio. Signing in opens /portfolio and the server logs 'Route \"/portfolio\": Next.js encountered the unstable value Date.now() while prerendering'. Expected: no error. Priority Low."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The portfolio page opens without a server error (Priority: P1)

A collector signs in and lands on the portfolio page. The page shows as before and the server log records no "unstable value Date.now() while prerendering" error for it.

**Why this priority**: This is the reported bug. It is noise in the server log and could hide real problems.

**Independent Test**: Run the app, sign in, open the portfolio page and read the server log.

**Acceptance Scenarios**:

1. **Given** a signed-in collector, **When** `/portfolio` opens after sign-in, **Then** their portfolios are shown and the server log has no `Date.now()` prerender error for `/portfolio`.
2. **Given** a signed-out visitor, **When** they open `/portfolio`, **Then** the sign-in prompt is shown and no such error is logged.
3. **Given** the authentication service fails, **When** a visitor with a session opens `/portfolio`, **Then** the error state is shown, not the sign-in prompt.
4. **Given** a signed-in collector, **When** the list of portfolios cannot be read, **Then** the error state with a retry is shown, not an empty list.

### Edge Cases

- The app has no authentication configuration or cannot reach the service while reading the session: the sign-in prompt is shown, as now.
- The reset-password page also reads the signed-in user. If it logs the same error, it is fixed the same way in this ticket; if not, it is left unchanged.
- The holding back of the session read until a real request must not be swallowed by the page's own handling of authentication failures.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The session read for the portfolio page MUST happen only when a real request is served, never while the page is being prepared ahead of one.
- **FR-002**: Opening `/portfolio`, signed in or out, MUST log no `Date.now()` prerender error.
- **FR-003**: The page MUST keep its states: portfolio list, sign-in prompt, and error state (authentication failure or failed portfolio read).
- **FR-004**: While the page content is loading, the existing loading state MUST be shown.
- **FR-005**: If the reset-password page logs the same error, it MUST be fixed the same way without changing what it shows.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero errors of this kind in the server log across signing in and opening the portfolio page, where the error appears at least once before the fix.
- **SC-002**: All existing automated checks (lint, type check, unit tests, portfolio and sign-in browser tests) pass.

## Assumptions

- No visible design change and no data change.
- The error is reproduced on the development server with a local database before the fix is chosen; if holding back the session read does not remove it, the real source of the time read is fixed instead, keeping FR-003.
