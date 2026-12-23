# Feature Specification: Tailwind, design tokens and base components

**Feature Branch**: `tickets/SCRUM-134` | **Created**: 2026-12-23 | **Ticket**: SCRUM-134

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a developer, I want a shared design system so that every screen looks like one product.

**Acceptance Scenarios**:

1. **Given** the app, **When** any page loads, **Then** it uses the Inter font and the reference colours, and pages not yet redone stay usable at 360px and 1440px.
2. **Given** a new screen, **When** it uses a base component, **Then** the component has the reference size, colour and radius.

### Edge Cases

- The system dark setting keeps working.
- The dialog is centred, closes with Escape and its close button, and has a title.

## Requirements

- **FR-001**: Tailwind MUST be added without its global reset, with tokens for the reference colours, radii and type scale.
- **FR-002**: Inter MUST be served by the app itself.
- **FR-003**: Base components MUST exist: button, input, select, pills, segmented control, table, dialog, empty state.
- **FR-004**: Existing global element rules MUST not override utility classes.
- **FR-005**: Lint, type check and tests MUST pass.

## Success Criteria

- **SC-001**: A utility class on a component takes effect in the browser.
- **SC-002**: No existing page loses its layout.

## Assumptions

- See section 9 of planning/tickets/SCRUM-134.md.

## Clarifications

### Session 2026-12-23

- No open questions.
