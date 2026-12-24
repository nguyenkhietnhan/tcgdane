# Feature Specification: Local acceptance run

**Feature Branch**: `tickets/SCRUM-144`

**Created**: 2026-12-23

**Status**: Draft

**Input**: SCRUM-144 (Q-01) "Local acceptance run on a clean checkout". Agreed requirements: `planning/tickets/SCRUM-144.md`, section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prove the local build from nothing (Priority: P1)

The owner gets proof that a clean checkout with an empty database reaches a working product: checks are green, the data jobs fill the database, and a new collector can sign up, add a card and see its value.

**Why this priority**: without this, nothing else in the run means anything.

**Independent Test**: run the steps on a new clone and read the record.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** lint, type check, unit tests, build, database tests and ownership tests run, **Then** each passes.
2. **Given** an empty database, **When** the catalog import, price, exchange-rate, image and price history jobs run, **Then** each ends successfully; the history job has worked through the latest day with an archive.
3. **Given** a new visitor, **When** they sign up, verify through the inbox and add a card, **Then** the card's value is on screen less than 2 minutes after they opened the sign-up page.

### User Story 2 - Every launch feature works on phone and desktop (Priority: P2)

**Why this priority**: the redesign touched every screen.

**Independent Test**: walk each launch feature L1-L15 (PRD v4 section 2) at 360px and 1440px.

**Acceptance Scenarios**:

1. **Given** real data, **When** each feature is used at 360px and at 1440px, **Then** the page loads with data, its main action succeeds, nothing overflows sideways and no console error appears.
2. **Given** the imported catalog, **When** search speed is measured, **Then** 95 of 100 searches answer in under 500 ms.

### User Story 3 - Safe to move (Priority: P3)

**Why this priority**: the deploy depends on the regression suite and on being able to restore data.

**Independent Test**: run the regression suite, then dump and restore.

**Acceptance Scenarios**:

1. **Given** the clean checkout, **When** the full browser regression suite runs, **Then** it passes.
2. **Given** a dump of the run's database, **When** it is restored into an empty database on a new server, **Then** it restores without errors, row counts match, and the app's access rules still hold.

### Edge Cases

- A check fails: only a defect in a test, script or document that stops a check from running is fixed here. An app defect is recorded as failed, gets a bug ticket, and the run is not reported as passed.
- An outside data source is down or refuses: the step is retried later, never faster than its pacing; if it still fails, it is recorded as failed.
- The history job stops part-way (it stopped once on low memory): it is run again and continues from the kept archives.
- A new server does not have the database roles a dump refers to.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The run MUST use a new clone with its own database, mail inbox and ports. The developer's database MUST NOT be changed or reset, and this MUST be checked before any job or reset runs.
- **FR-002**: The run MUST record the commit it was run on.
- **FR-003**: Lint, type check, unit tests, build, database tests and ownership tests MUST be run and their results recorded.
- **FR-004**: All data jobs MUST run on real data against the empty database. The price sync runs once, not again within 24 hours.
- **FR-005**: Price archives already downloaded MUST be reused, and archives downloaded by the run MUST be kept, so no day is downloaded twice.
- Owner decision (2026-12-24): finishing the price history backfill and the image copy is skipped. Record both as skipped by the owner, with how far the backfill got; they do not count against the overall result.
- **FR-006**: The sign-up to card value journey MUST be timed from opening the sign-up page.
- **FR-007**: Each of L1-L15 MUST get a result at 360px and at 1440px. What cannot be checked locally (Google sign-in without a client, an analytics vendor) MUST be recorded as not tested. The terms, privacy and takedown contact pages (L13) are deferred by the owner (2026-12-24): record them as not built and deferred; they do not count against the overall result. Account deletion is still checked.
- **FR-008**: Search speed MUST be measured on the imported catalog.
- **FR-009**: The existing regression suite MUST be run; no new browser tests are written for this ticket.
- **FR-010**: A dump MUST be restored into an empty database on a new server and compared by row count.
- **FR-011**: A record in `planning/acceptance/` MUST give each check's result, the commit, how to repeat it, what was not checked, and the tickets for failures. It MUST contain no secrets.
- **FR-012**: The overall result MUST be "passed" only if every required check passed.

### Key Entities

- **Acceptance record**: date, commit, one result per check (passed, failed, not tested) with evidence, and follow-up tickets.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every acceptance check of SCRUM-144 has a recorded result.
- **SC-002**: A new collector sees a card's value in under 2 minutes.
- **SC-003**: Search answers in under 500 ms at p95.
- **SC-004**: 30 of 30 feature and width results (L1-L15, 360px and 1440px) are recorded, each passed, failed or not tested with a reason.
- **SC-005**: The restored database has the same row counts as the source.

## Assumptions

- "Ready to deploy" is PRD v4 section 7; PRD v4 and the local-first plan are drafts that the finished phases already follow.
- No deploy, host or paid service is involved.
