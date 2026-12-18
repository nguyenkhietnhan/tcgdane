# Feature Specification: Price Chart Shows Missed Days

**Feature Branch**: `tickets/SCRUM-86`

**Created**: 2026-12-18

**Status**: Draft

**Input**: SCRUM-86, "Price chart should not show days the price job missed as unchanged". Owner answer: break the line on missed days and say so in the chart's text summary.

## Clarifications

### Session 2026-12-18

- Q: If the date cannot be recorded after a clean run (for a reason other than the database change not being applied yet), does the run count as failed? → A: Yes. The saved prices stay, the job reports the failure, and a later successful run for the same data date records it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Missed days are a break in the line (Priority: P1)

A collector reading the price chart on a card page sees a break in the line on days when nobody checked the price, so a level line only ever means "checked and unchanged".

**Why this priority**: This is the whole point of the ticket.

**Independent Test**: Give a variant a price history with known checked and unchecked days, open its card page and look at the chart and its text summary.

**Acceptance Scenarios**:

1. **Given** checked days are recorded for the variant's price source and some days in the range are not among them, **When** the chart is shown, **Then** the line breaks over those days.
2. **Given** the same chart, **When** the text summary is read, **Then** it says how many days in the range were not checked.
3. **Given** every day in the range was checked, **When** the chart is shown, **Then** the line is unbroken and the summary says nothing about unchecked days.
4. **Given** a single checked day between two unchecked stretches, **When** the chart is shown, **Then** that day still shows, as a dot.
5. **Given** the range's first day was not checked, **When** the summary is read, **Then** it starts at the first checked day.
6. **Given** days before the first recorded date of the source, **When** the chart is shown, **Then** they are drawn as before (no break), because whether they were checked is unknown.
7. **Given** a day with a saved price of the variant, or the variant's last checked date, **When** the chart is shown, **Then** that day counts as checked even if it was not recorded.

---

### User Story 2 - A day is recorded only after a clean price run (Priority: P1)

The daily price job records a date as checked only when the whole run succeeded, so a partly failed run does not make unchecked prices look checked.

**Why this priority**: Without a truthful record the chart cannot be truthful.

**Independent Test**: Run the price job against a fake source with and without failures and check which dates are recorded.

**Acceptance Scenarios**:

1. **Given** a run in which every price group loaded, the data date did not change, every batch was written and at least one variant was priced, **When** it ends, **Then** the source's data date is recorded once.
2. **Given** a run with any failure (a group not loaded, the fetch time running out, a changed data date, a batch not written, nothing priced), **When** it ends, **Then** no date is recorded.
3. **Given** a date already recorded, **When** the job runs again for it, **Then** nothing is duplicated and the run succeeds.
4. **Given** a clean run whose date cannot be recorded, **When** it ends, **Then** the saved prices stay and the run is reported as failed.

### Edge Cases

- The database does not have the change yet: the chart draws as it does today and the price job still saves prices without failing because of the missing record. Any other read error still shows the error page.
- No date is recorded for the source yet: the chart draws as it does today.
- A range ends on the variant's last checked date, so its last day is never a break; its first day can be.
- A range that does not reach back far enough still says "not enough history".
- A data date the source never published is not recorded, so it shows as not checked.
- A variant the source left out on a day the job ran cleanly still draws level (known limit).
- Price rows in search results do not change.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The price job MUST record the pair (price source, data date) once, after the whole run, and only if the run had no failure at all: every price group loaded, the data date unchanged, every batch written and at least one variant priced.
- **FR-002**: Recording a pair that is already recorded MUST change nothing and MUST NOT be an error.
- **FR-009**: If recording fails after a clean run, the run MUST be reported as failed, except when the database change is not applied yet (FR-007).
- **FR-003**: Anyone MUST be able to read the recorded dates; only the price job (and service-level maintenance, including deleting) MUST be able to change them.
- **FR-004**: For the card page chart, a day MUST count as checked when it is recorded for the chart's price source, or the variant has a saved price of that source on it, or it is the variant's last checked date, or it is earlier than the source's first recorded date.
- **FR-005**: The chart line MUST break over days that are not checked; a checked day with no checked neighbour MUST still be visible.
- **FR-006**: The text summary MUST state the number of unchecked days in the range when there is at least one, and nothing about it otherwise. Its first and last amounts and dates, and its lowest and highest, MUST use checked days only.
- **FR-007**: Until the database change is applied, the card page and the price job MUST keep working; only the "it does not exist" answer for the new data may be tolerated.
- **FR-008**: Search result prices and one-day changes MUST NOT change.

### Key Entities

- **Checked date**: a price source and a data date on which a price run for that source completed without any failure.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After recording starts, no missed day of a source is drawn as part of the line, unless the variant has a saved price on it or it is the variant's last checked date.
- **SC-002**: A screen reader user learns how many days of the shown range were not checked.
- **SC-003**: A run with any failure records no date.
- **SC-004**: The card page shows prices and a chart both before and after the database change is applied.

## Assumptions

- Past missed days are not reconstructed; recording starts when this ships and the database change is applied.
- The owner applies the database change to the hosted database after the merge (manual task).
- The hosted job runs from `main`, so recording on the live site starts after `dev` is merged into `main` and the change is applied.
