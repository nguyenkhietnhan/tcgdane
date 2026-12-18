# Feature Specification: Reject implausible exchange rates before they are stored

**Feature Branch**: `tickets/SCRUM-84`

**Created**: 2026-12-18

**Status**: Draft

**Input**: Jira SCRUM-84, "[Prices] Reject implausible exchange rates before they are stored"; analysis in `planning/tickets/SCRUM-84.md`.

## User Scenarios & Testing *(mandatory)*

The daily rate job saves how many Vietnamese dong one US dollar is worth. A stored rate is never changed, so one wrong value stays for good. Collectors must not see VND values built on a wrong rate.

### User Story 1 - A wrong rate is never stored (Priority: P1)

The daily job accepts a rate only from 20,000 to 35,000 VND per US dollar, both included. A value outside that range is treated as unusable.

**Why this priority**: A wrong stored rate makes every later conversion for that date wrong until someone edits the data by hand.

**Independent Test**: Run the job against a source that answers 2.6 for one day and normal values for the others.

**Acceptance Scenarios**:

1. **Given** the source gives a rate inside the range, **When** the job runs, **Then** it is stored as before.
2. **Given** the source gives exactly 20,000 or exactly 35,000, **When** the job runs, **Then** it is stored.
3. **Given** every host gives a rate outside the range for a day (such as 1, 2.6, 19,999.99 or 35,000.01), **When** the job runs, **Then** nothing is stored for that day, the other days are stored and the run is reported as failed.

### User Story 2 - The second host is tried (Priority: P2)

When the first host gives a rate outside the range, the job asks the mirror host.

**Why this priority**: A fault on one host alone should not stop the day's rate from being saved.

**Independent Test**: Run the job with a first host that answers 1 and a mirror that answers a normal value.

**Acceptance Scenarios**:

1. **Given** the first host gives a rate outside the range and the mirror gives one inside, **When** the job runs, **Then** the mirror's rate is stored and the day is not a failure.
2. **Given** one host gives a rate outside the range and the other has no file for the day, **When** the job runs, **Then** the day is recorded as failed, not as skipped, and nothing is stored for it.

### User Story 3 - The owner can tell why a run failed (Priority: P3)

The failure of a rejected day names the date and the rejected value.

**Why this priority**: The owner needs to tell a refused value from a source that is down.

**Independent Test**: Run the job with both hosts answering 2.6 and read the reported failure.

**Acceptance Scenarios**:

1. **Given** both hosts give a rate outside the range, **When** the run is reported, **Then** the failure names the date and the rejected value.

### Edge Cases

- A day that stays wrong at the source is asked again and fails on every run until the source is fixed.
- Five failed days in a row stop the run (existing rule); newer days are handled first, so they are already saved.
- If the first host's value is rejected and the mirror then fails for another reason, the reported reason is the mirror's and need not show the rejected value.
- Rates already stored are not checked or changed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The job MUST accept a rate only when it is from 20,000 to 35,000 VND per US dollar, bounds included.
- **FR-002**: A rate outside the range MUST NOT be stored.
- **FR-003**: For a rate outside the range, the job MUST try the mirror host, and store the mirror's rate if it is inside the range.
- **FR-004**: A day for which no host gives a usable rate, with at least one host failing or giving an out-of-range value, MUST be reported as a failure and make the run fail; it MUST NOT be counted as skipped.
- **FR-005**: When the last host asked gave an out-of-range value, the failure MUST name the date and that value.
- **FR-006**: Rates already stored MUST NOT be checked or changed.

### Key Entities

- **Daily exchange rate**: a date, how many Vietnamese dong one US dollar is worth that day, and the source. One per date, unchanged by this feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No rate below 20,000 or above 35,000 is stored by any run.
- **SC-002**: Every rate from 20,000 to 35,000 that was stored before this change is still stored by it.
- **SC-003**: Every run in which a day could not get a usable rate is reported as failed.

## Assumptions

- The range was chosen by the owner on 2026-12-18. Changing it later is a small code change; days missed meanwhile are filled in by the next run.
- A wrong value inside the range is still accepted. Checking the jump from the day before is out of scope.
- No change to the stored data's structure and nothing for visitors to see.
