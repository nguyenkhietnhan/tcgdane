# Feature Specification: App Shell, Navigation and Error Monitoring

**Feature Branch**: `tickets/SCRUM-16`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "planning\tickets\SCRUM-16.md" (SCRUM-16, story F-04: App shell, nav, Sentry)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Move around the app from any page (Priority: P1)

A visitor sees the same top bar on every page and uses it to move between Explore, Sets and
Portfolio, on a phone or a desktop, without signing in.

**Why this priority**: Every later screen sits inside this frame, and sign-up (A-01) and the
currency selector (P-03) are waiting for it.

**Independent Test**: Open the site, visit each of the three sections from the top bar on a
narrow and a wide screen, and confirm the bar stays and no link leads to a missing page.

**Acceptance Scenarios**:

1. **Given** any page, **When** it loads, **Then** the top bar shows Explore, Sets, Portfolio,
   search, a currency selector and an account menu.
2. **Given** any page, **When** the visitor selects Explore, Sets or Portfolio, **Then** that
   section opens with the top bar still in place and a message that its content is not available
   yet.
3. **Given** a section is open, **When** the visitor looks at the top bar, **Then** that
   section's link is marked as the current one.
4. **Given** a screen 360 px wide, **When** the visitor opens the menu button, **Then** every
   top bar item is reachable and the page does not scroll sideways.
5. **Given** a visitor using only a keyboard, **When** they tab through the top bar, **Then**
   every control can be reached and operated, and the focused one is visible.

---

### User Story 2 - The owner sees errors that users hit (Priority: P2)

When something breaks in a visitor's browser or on the server, the owner finds a report in the
error monitoring service without waiting for someone to complain.

**Why this priority**: "No new errors" is part of the project's Definition of Done, and the
earlier delivery pipeline story (F-01) cannot close until this check works. The navigation is
usable without it.

**Independent Test**: Trigger one deliberate error in the browser and one on the server of a
deployed site, and confirm both reports arrive, labelled with the environment they came from.

**Acceptance Scenarios**:

1. **Given** a deployed site with monitoring configured, **When** an error occurs in the
   browser, **Then** a report appears in the monitoring service.
2. **Given** the same site, **When** an error occurs on the server, **Then** a report appears in
   the monitoring service.
3. **Given** a report from a preview deployment, **When** the owner reads it, **Then** it is
   distinguishable from a production report.
4. **Given** no monitoring configuration (local development, automated checks, a fork),
   **When** the app is built and run, **Then** it works normally and sends nothing.

---

### User Story 3 - Waiting, empty and failed screens look consistent (Priority: P3)

A visitor who is waiting for a page, reaches a section with nothing in it, hits a failure or
types a wrong address sees a clear message in the same style, with the top bar still available.

**Why this priority**: Later screens reuse these states. Few of them can occur before real data
exists.

**Independent Test**: View each state once: loading, empty, error and page not found.

**Acceptance Scenarios**:

1. **Given** a page that is still loading, **When** the visitor waits, **Then** a loading
   indicator is shown.
2. **Given** a section with no content, **When** it opens, **Then** an empty state explains why.
3. **Given** a page that fails, **When** the failure is shown, **Then** the visitor sees an
   error message with a way to try again, and no technical details.
4. **Given** an address that does not exist, **When** the visitor opens it, **Then** a "page not
   found" message is shown with a way back to Explore.

### Edge Cases

- Sections whose content does not exist yet must open a placeholder, never "page not found".
- Search, currency switching and sign-in do not work yet. Their controls must say or show that,
  and must not appear broken.
- On narrow screens the six items do not fit in one row.
- If the whole page frame fails, the visitor still sees an error message and not a blank screen.
- If the monitoring service is unreachable or blocked by the visitor's browser, the app keeps
  working and shows no extra error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every page MUST show a top bar containing links to Explore, Sets and Portfolio, a
  search control, a currency selector and an account menu.
- **FR-002**: Explore, Sets and Portfolio MUST each open a page showing the shared empty state
  until their content is built.
- **FR-003**: The top bar MUST indicate which of the three sections is currently open.
- **FR-004**: The search control MUST be visible but disabled, with a hint that search is coming
  later.
- **FR-005**: The currency selector MUST show USD as the only available choice. It MUST NOT
  convert or save anything.
- **FR-006**: The account menu MUST show the signed-out state with a "Sign in" item that is
  marked as not yet available.
- **FR-007**: Visitors MUST be able to use every page without signing in.
- **FR-008**: The layout MUST be usable from 360 px width upward with no horizontal scrolling.
  Below about 768 px the top bar items MUST be reachable through a menu button.
- **FR-009**: All top bar controls MUST be operable by keyboard, show visible focus and have a
  text label that assistive technology can read.
- **FR-010**: All visible text MUST be in English.
- **FR-011**: The product MUST provide reusable loading, empty and error states that later
  screens can use, plus a "page not found" page.
- **FR-012**: Errors occurring in the browser and on the server MUST be reported to the error
  monitoring service.
- **FR-013**: Each error report MUST identify whether it came from production or a preview.
- **FR-014**: Error reports MUST NOT include a user's email address or IP address.
- **FR-015**: The app MUST build and run without any monitoring configuration. Monitoring
  credentials MUST NOT be stored in the repository.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can reach any of the three sections from any page in one selection on a
  wide screen, and in two on a phone.
- **SC-002**: 100% of top bar links open a working page.
- **SC-003**: At 360 px and 1280 px widths, no page scrolls sideways and every top bar item is
  reachable.
- **SC-004**: Every top bar control can be used without a mouse.
- **SC-005**: A deliberate browser error and a deliberate server error each reach the owner
  within 5 minutes.
- **SC-006**: Error monitoring adds no cost.

## Assumptions

- This feature delivers the frame only. Search behaviour belongs to the catalog epic (E2),
  currency switching to P-03 and sign-in to A-01.
- Other items seen on the reference product (Shop, Showcase, About Us, notifications) are out of
  scope.
- No analytics event is required for this story.
- The owner can create a free error monitoring project (the sprint plan names Sentry, decision
  D12 requires a free tier) and provide its configuration. Without it, User Story 2 cannot be
  verified, but User Stories 1 and 3 are unaffected.
- The delivery pipeline from F-01 is already merged and provides preview and production
  deployments.
- Any deliberate test error used for verification is removed afterwards.
