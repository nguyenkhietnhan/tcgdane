# Feature Specification: Fetch the card once per request

**Feature Branch**: `tickets/SCRUM-54`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-54: Fetch the card once per request, not twice. The card page asks for the same card twice in one request (once for the page title, once for the content). Share one read between them."

## Clarifications

### Session 2026-12-14

- Q: How is "one read" proven in a unit test, since React's request cache does nothing outside a request? → A: Mock the cache with a memoizing wrapper and mock the Supabase client; assert one query per id (planning/tickets/SCRUM-54.md, section 9).
- Q: Should a failed read behave differently once shared? → A: No; the title still falls back and the page still throws to the error page. A test checks a rejected read still rejects.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A card view reads the catalog once (Priority: P1)

A visitor opens a card page. The page needs the card for its title and for its content. Both use the same single read of the catalog, so each card view costs one read, not two. The visitor sees no difference.

**Why this priority**: It is the whole ticket. The project runs on free tiers, so halving reads on a busy page is worth it.

**Independent Test**: Request the same card twice within one request and count catalog reads: there is one. Request two different cards in two requests: each does its own read.

**Acceptance Scenarios**:

1. **Given** a card that exists, **When** a visitor opens its page, **Then** the catalog is read once for that view.
2. **Given** the same page view, **When** the title and the content are produced, **Then** both show the same card.
3. **Given** two separate visits, **When** the card changes in between, **Then** the second visit shows the current data (nothing is kept between requests).

---

### User Story 2 - Failures and missing cards behave as before (Priority: P2)

A visitor who opens an unknown card, a sealed product or a bad address still gets "not found". If the catalog cannot be read, the title falls back to a plain "Card" title and the page shows the error page, as today.

**Why this priority**: Sharing the read must not change what visitors see when something goes wrong.

**Independent Test**: With a failing read, a request for the card rejects both for the title (which handles it) and the page (which shows the error page).

**Acceptance Scenarios**:

1. **Given** an unknown id or sealed product, **When** the page is opened, **Then** "not found" is shown.
2. **Given** a failed catalog read, **When** the page is opened, **Then** the error page is shown and the tab title falls back to the generic card title.

### Edge Cases

- A bad card id never reaches the catalog (no read at all).
- Two different cards in the same request are read separately.
- A shared failed read still fails for both users of it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: One card view MUST read the card from the catalog once, however many parts of the page need it.
- **FR-002**: The page title and page content MUST show the same card.
- **FR-003**: The shared read MUST last only for one request; a later request MUST read again.
- **FR-004**: Not-found, bad-id and failed-read behaviour MUST stay as it is today.
- **FR-005**: Unit tests, lint and type check MUST pass, and a test MUST show one read for two requests of the same card and a separate read for a different card.
- **FR-006**: The project notes for the card page MUST mention the shared read.

### Key Entities

- **Card**: one catalog card with its set and variants, as shown on the card page. No change.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Catalog reads per card view drop from 2 to 1.
- **SC-002**: Visitors see no difference in the card page, title or error behaviour.
- **SC-003**: All unit tests, lint and type check pass.

## Assumptions

- The saving applies to a single request only; no data is kept across visits.
- Behaviour for failed reads is unchanged: the title tolerates it, the page does not.
- The Next.js version in use shares such a read between the title and the page (to be confirmed in its docs while building).
- Out of scope: caching across requests, other pages.
