# Feature Specification: App shell: sidebar, breadcrumb, header search, currency and account menus

**Feature Branch**: `tickets/SCRUM-135` | **Created**: 2026-12-23 | **Ticket**: SCRUM-135

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a user, I want consistent navigation so that I can move around on a phone or a desktop.

**Acceptance Scenarios**:

1. **Given** a wide screen, **When** any page opens, **Then** a sidebar lists Home, Explore, Sets and Portfolio, and a header shows a breadcrumb, search, currency and account.
2. **Given** a 360px screen, **When** any page opens, **Then** a bottom bar lists the four sections and the Menu button shows search, currency and account.
3. **Given** a signed-out visitor on Portfolio, **When** the prompt shows, **Then** its Sign in button overlaps no text.
4. **Given** any width, **When** search results show, **Then** the panel stays inside the window and pages have margins.

### Edge Cases

- The bottom bar does not cover page content.
- The open menu closes when the bar or the page is used.

## Requirements

- **FR-001**: The shell MUST provide the four sections on every width.
- **FR-002**: A breadcrumb MUST show where the visitor is.
- **FR-003**: B1, B2 and B6 MUST be fixed.
- **FR-004**: Browser tests MUST be updated for the new structure.

## Success Criteria

- **SC-001**: No horizontal scrolling at 360px, 768px or 1440px.

## Assumptions

- See section 9 of planning/tickets/SCRUM-135.md.

## Clarifications

### Session 2026-12-23

- No open questions.
