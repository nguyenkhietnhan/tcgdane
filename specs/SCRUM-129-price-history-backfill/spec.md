# Feature Specification: Price history backfill (SCRUM-129)

**Feature Branch**: `tickets/SCRUM-129` · **Created**: 2026-12-23

**Input**: SCRUM-129 (J-02). Agreed decisions: `planning/tickets/SCRUM-129.md` section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Charts with real history (Priority: P1)

The owner runs one command that brings in TCGCSV's daily archives from 2024-02-08; collectors then see real price history on card pages.

**Acceptance Scenarios**:

1. **Given** a local catalog with priced cards, **When** the backfill runs, **Then** each archive day from 2024-02-08 is downloaded once, one at a time with a pause and a `tcgdane` User-Agent, and price changes are stored with source `tcgcsv`.
2. **Given** an interrupted run, **When** it is run again, **Then** downloaded archives are not downloaded again and the history ends up complete.
3. **Given** a finished run, **When** a card page is opened, **Then** its chart shows the longer ranges with history.
4. **Given** prices already saved by the daily job, **When** the backfill runs, **Then** they are not changed or deleted.

### Edge Cases

- A day with no archive: skipped, shown as a gap, not a failure.
- A day that cannot be downloaded or read: nothing of that day is written, the run goes on and ends with a failure; three in a row stop the run.
- The extraction tool cannot read the archive: the run says so.
- The catalog grows: a rerun replays the cached files for the new cards.

## Requirements *(mandatory)*

- **FR-001**: One command (`npm run backfill:prices`) MUST process every day from 2024-02-08 up to today, oldest first; `--to=YYYY-MM-DD` ends earlier.
- **FR-002**: Downloads MUST be one at a time, at least 1 second apart, with a custom User-Agent, and MUST never repeat for an archive already held.
- **FR-003**: A partly downloaded file MUST NOT count as held.
- **FR-004**: Prices MUST be matched to variants as the daily job does, and stored with their source.
- **FR-005**: A price point MUST be added only when the price differs from the latest one on or before that day; existing points MUST NOT change.
- **FR-006**: A day processed completely MUST count as checked; others MUST NOT.
- **FR-007**: Running it again MUST give the same data.
- **FR-008**: Only the job role may write history.
- **FR-009**: The run MUST report days processed, missing and failed, and exit 0, 1 or 2 like the price job.

## Success Criteria *(mandatory)*

- **SC-001**: After one run, a card priced since 2024 shows a 6-month chart.
- **SC-002**: A second run downloads nothing but new days and adds no points.

## Assumptions

- Local database only; the archives are kept under `.cache/` (git-ignored), about 2 to 4 GB.
- Extraction uses the system's `bsdtar`.
