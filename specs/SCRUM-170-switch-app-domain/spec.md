# Feature Specification: Switch app.tcgdane.com to Vibe Host and measure

**Feature Branch**: `tickets/SCRUM-170`

**Created**: 2027-01-01

**Status**: Draft

**Input**: SCRUM-170; agreed requirements in `planning/tickets/SCRUM-170.md` section 9

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Collectors reach the new app on the real domain (Priority: P1)

Collectors open `app.tcgdane.com` and get the new host's app through Cloudflare; the old app stays ready as the fallback.

**Why this priority**: it is the purpose of the ticket.

**Independent Test**: open `https://app.tcgdane.com` and run the step 4 checks of `planning/vibehost-switch-steps.md`.

**Acceptance Scenarios**:

1. **Given** the domain is switched, **When** a visitor opens the home page, `/sets`, `/explore` and a card page, **Then** each opens with no redirect loop, served by the new host, with images from `images.tcgdane.com`.
2. **Given** the switch, **When** the owner signs up with an address that is not the mail account's, opens the link and signs in, **Then** they are signed in.
3. **Given** one wrong password was entered, **When** the website log is read, **Then** it has no missing `CF_ORIGIN_SECRET` warning for a request from Cloudflare.
4. **Given** a failed check, **When** the old DNS record is restored, **Then** the old app serves the domain again.

### User Story 2 - The new app is fast and works on phones (Priority: P2)

**Why this priority**: the switch is accepted only if speed and phone layout hold.

**Independent Test**: time and view the four catalog pages on the real domain.

**Acceptance Scenarios**:

1. **Given** a computer in Vietnam, **When** `/`, `/sets`, one set page and one card page are timed, **Then** each answers in under 1 second and the tool, numbers and date are recorded in `planning/acceptance/`.
2. **Given** a 360px wide viewport, **When** the same pages are opened, **Then** nothing is cut off and there is no sideways scrolling.

### Edge Cases

- The host has no certificate for the domain yet: HTTPS is briefly unavailable. The record stays unproxied until the certificate exists.
- The certificate does not arrive or a check fails: restore the old record.
- Sentry shows an error after the switch: it is labelled `production`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `app.tcgdane.com` MUST be served by the new host through Cloudflare, and `tcgdane.com` MUST keep redirecting to it.
- **FR-002**: Sign-in addresses of the host app MUST be `https://app.tcgdane.com`.
- **FR-003**: The old DNS record MUST be written down before the change, and the old app and database MUST NOT be removed.
- **FR-004**: The mail records of the zone MUST NOT change.
- **FR-005**: Secrets MUST NOT be copied into chat, files, screenshots or the ticket.
- **FR-006**: The step 4 checks MUST pass on the real domain, including the sign-up.
- **FR-007**: The speed and 360px results MUST be recorded in `planning/acceptance/`.
- **FR-008**: The switch guide MUST name SCRUM-170 as the ticket to close.
- **FR-009**: `test.tcgdane.com` MUST be removed only after every check passes.

## Clarifications

### Session 2027-01-02

- Q: Does the speed result pass (every median under 1 s, 6 of 80 requests through Cloudflare over 1 s)? → A: Yes, accepted by the owner; SC-002 is judged on the median, and the slow tail becomes a follow-up.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All checks of the switch guide pass on `app.tcgdane.com`.
- **SC-002**: Each of the four catalog pages answers in under 1 second from Vietnam (median).
- **SC-003**: No sideways scrolling at 360px on those pages.
- **SC-004**: Rolling back takes one record change.

## Assumptions

- The TTL is already 5 minutes, so no day of waiting is needed before the change.
- The owner is signed in to Cloudflare and the host panel in Chrome, and does the password sign-up.
- Accounts and collections of the old app do not move (decision N10).
