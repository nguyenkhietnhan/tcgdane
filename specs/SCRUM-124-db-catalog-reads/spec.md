# Feature Specification: Catalog, search and rate reads on PostgreSQL (D-02a)

**Feature Branch**: `tickets/SCRUM-124`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "SCRUM-124 D-02a data access layer for catalog, search and FX reads". Agreed requirements: `planning/tickets/SCRUM-124.md`, sections 6, 7 and 9.

## Clarifications

### Session 2026-12-23

- Q: Which reads move now? → A: Sets, set, card, search, and the rate they use. The signed-in user, their currency and all holding code stay on Supabase until A-01 and SCRUM-125.
- Q: What does a signed-in collector see in place of the add form? → A: "Adding to a portfolio is unavailable right now."
- Q: Where does the speed-check data come from? → A: A repeatable script that fills the local database only.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse and search as before (Priority: P1)

A visitor browses sets, opens a set and a card, and searches, with data from the project's own PostgreSQL.

**Why this priority**: The public catalog is the product's first use.

**Independent Test**: Fill the local database, run the app and use the four pages.

**Acceptance Scenarios**:

1. **Given** a filled local database, **When** a visitor opens `/sets`, a set, a card and searches, **Then** the order, page sizes, fields, prices, "Stale" badge and chart behave as before.
2. **Given** VND is selected and a rate is stored, **When** a card or search result is shown, **Then** amounts are converted at today's rate (else the nearest earlier, else later).
3. **Given** an unknown set or card, **Then** the not-found page shows; **Given** an empty catalog, **Then** the empty state shows.
4. **Given** the database cannot be reached, **Then** pages show the existing error state and search shows its error with retry.

### User Story 2 - No wrong write to a collection (Priority: P1)

**Why this priority**: Card ids now come from a different database than the collections.

**Independent Test**: Open a card page signed in; no add form appears.

**Acceptance Scenarios**:

1. **Given** a signed-in collector, **When** they open a card, **Then** the unavailable message shows instead of the form.
2. **Given** a signed-out visitor, **Then** the sign-in prompt shows as before.

### User Story 3 - Fast search (Priority: P2)

**Why this priority**: Search was slow on the old app.

**Independent Test**: Run the speed check against the local database.

**Acceptance Scenarios**:

1. **Given** a local catalog of about 20,000 cards, **When** `time:search` runs, **Then** p95 is under 500 ms.

### Edge Cases

- Building the app on a machine with no database succeeds and no page stores database content at build time.
- A card with no price shows as before (no amounts).
- The test-data script can only connect to the database on this computer, and running it twice adds nothing.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `src/lib/db/` MUST provide a connection pool from `DATABASE_URL` and a read helper that runs as role `anon`, so row-level security applies.
- **FR-002**: Set list, set, set cards, card with prices and price runs, search, search row prices and the rate for the card page and search MUST read through it.
- **FR-003**: The catalog, search and rate read modules, the card page and the search route MUST NOT import `@supabase` directly or through `@/lib/supabase/server`.
- **FR-004**: Holding code (add, change, portfolio pages) MUST keep reading the rate from Supabase.
- **FR-005**: The card page MUST show a signed-in collector the unavailable message in place of the add form.
- **FR-006**: Nothing MUST query the database during `next build`.
- **FR-007**: Database values MUST reach pages in the same shapes as before (ids and amounts as numbers, dates as `YYYY-MM-DD`).
- **FR-008**: A script (`db:seed`) MUST fill the local database with test sets, cards, variants, prices and USD/VND rates, about the size of the real catalog.
- **FR-009**: `time:search` MUST run against the local database as `anon`.
- **FR-010**: The tests for these areas MUST pass, rewritten for the new client where needed.
- **FR-011**: `CLAUDE.md`, `apps/web/CLAUDE.md` and `.env.example` MUST describe the new reads and commands.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Search p95 under 500 ms on about 20,000 cards.
- **SC-002**: The four public pages work with only the local database holding catalog data.
- **SC-003**: Zero writes to Supabase carry a card or variant id from the local database.
- **SC-004**: Lint, type check, tests and build pass.

## Assumptions

- `dev` is not merged into `main` until cutover (PRD v4 M11); the fallback keeps running from `main`.
- Browser tests seed Supabase and no longer match the catalog pages; T-01 moves them.
- Until SCRUM-125, a card link from a portfolio page on `dev` can miss, because ids differ.
