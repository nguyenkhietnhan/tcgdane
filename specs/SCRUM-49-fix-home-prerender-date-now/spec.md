# Feature Specification: Fix home page prerender error and pin Node version

**Feature Branch**: `tickets/SCRUM-49`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-49 [Home] Prerender fails on "/" with Date.now() error from Supabase session load. Production logs a runtime error for route "/": Next.js encountered the unstable value Date.now() while prerendering (from the Supabase session load). Expected: "/" renders without error; the session read happens at request time. Also pin the Node engine to 24.x."

## Clarifications

### Session 2026-12-14

- Q: Is the fix limited to "/" or must it cover all pages that share the top bar? → A: All pages; the session read lives in the shared top bar, and the build check covers every route (planning/tickets/SCRUM-49.md, section 9).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Home page loads without a runtime error (Priority: P1)

A visitor, signed in or not, opens the home page. The page shows as before and the production logs record no "unstable value Date.now() while prerendering" error for it.

**Why this priority**: This is the reported bug. It adds noise to error monitoring and could hide real problems.

**Independent Test**: Build the app and open `/` (and the other pages that share the top bar); the build and server logs contain no such error.

**Acceptance Scenarios**:

1. **Given** the app is built for production, **When** the home page is prepared, **Then** no "unstable value Date.now()" error is reported.
2. **Given** a signed-out visitor, **When** they open `/`, **Then** the top bar shows the signed-out account menu and the page content is shown.
3. **Given** a signed-in user, **When** they open `/`, **Then** the top bar shows their email in the account menu.
4. **Given** the authentication service is missing or unreachable, **When** a visitor opens `/`, **Then** the page still loads and shows the signed-out menu.

---

### User Story 2 - Node version is pinned to 24.x (Priority: P2)

The owner wants builds to stay on Node 24 and not move to a new major version by themselves.

**Why this priority**: Vercel warns that the open range upgrades automatically; a surprise major upgrade could break builds.

**Independent Test**: Read the engine field of every package file that has one; each says 24.x, and install, build and tests still pass on Node 24.

**Acceptance Scenarios**:

1. **Given** the root, web app and e2e package files, **When** their Node engine is read, **Then** each is `24.x`.
2. **Given** Node 24, **When** install, lint, type check and tests run, **Then** they pass.

### Edge Cases

- The same error may occur on other pages, since the top bar is in the shared layout. The fix and the check cover every page, not only "/".
- The error may already be gone on the current code, because the top bar changed after the failing deployment.
- A failed session read must never block the page.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The session read for the account menu MUST happen when a request is served, never while the page is being prerendered.
- **FR-002**: A production build and start MUST log no "unstable value Date.now() while prerendering" error for `/` or any other page.
- **FR-003**: The account menu MUST keep its three states: signed in (shows email), signed out, and authentication unavailable (shows signed-out).
- **FR-004**: Any fallback shown while the session loads MUST be the signed-out menu, as now.
- **FR-005**: The Node engine in the root, web app and e2e package files MUST be `24.x`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero prerender errors of this kind in build output and in production runtime logs for `/` over a day of traffic after deploy (confirmed by the owner).
- **SC-002**: All existing automated checks (lint, type check, unit tests, browser tests) still pass.
- **SC-003**: The Vercel build no longer shows the Node auto-upgrade warning.

## Assumptions

- The fix touches only the shared top bar session read; no visible design change.
- Production confirmation (SC-001) is a manual step after deploy.
- The e2e package file also carries the open Node range and is pinned for consistency.
