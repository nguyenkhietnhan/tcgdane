# Feature Specification: Stable Sets pagination browser test

**Feature Branch**: `tickets/SCRUM-74`

**Created**: 2026-12-17

**Status**: Draft

**Input**: SCRUM-74: the Sets pagination browser test (SCRUM-23 TC-004) is flaky because other tests add sets while it runs. Run it on its own, after the tests that add sets, in both CI test steps, and keep the check strict.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A failed test run means a real problem (Priority: P1)

The developer pushes work and reads the browser test result. The Sets pagination test (SCRUM-23 TC-004) never fails just because another test added a set between its two reads.

**Why this priority**: It is the cause of most failed CI attempts and hides real failures.

**Independent Test**: Run the whole browser test suite several times. TC-004 runs after the other tests and passes every time.

**Acceptance Scenarios**:

1. **Given** the whole suite is run, **When** TC-004 starts, **Then** every other test has finished and no other copy of TC-004 is running.
2. **Given** more than 24 sets exist, **When** page 1 and then page 2 of the Sets list are read once each, **Then** no set is on both pages.
3. **Given** another test failed, **When** the run continues, **Then** TC-004 is still run and its result is reported.
4. **Given** the repeat step that runs the set browsing tests three times each, **When** it runs, **Then** TC-004 is run at least once and never as two copies at the same time.
5. **Given** the regression run, **When** it finishes, **Then** TC-004's result is in the same single report as the other regression tests.

### Edge Cases

- A run limited to some test files still runs TC-004, on its own, after the selected tests.
- Without the settings needed to add test data, TC-004 is skipped, as today.
- A test added later that adds sets needs no change: TC-004 still runs after it.
- If page 2 really does repeat a set from page 1 (an app defect), TC-004 fails; it is not read again until it passes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: TC-004 MUST run only after all other browser tests of the same run have finished, one copy at a time.
- **FR-002**: TC-004 MUST run whether or not other tests failed.
- **FR-003**: TC-004 MUST read page 1 and page 2 once each and fail if a set is on both. The read-again retry MUST be removed.
- **FR-004**: TC-004 MUST keep its title and stay part of the regression suite.
- **FR-005**: FR-001 and FR-002 MUST hold in the full CI run, the CI repeat step and the regression run.
- **FR-006**: The regression run MUST keep producing one report that includes TC-004.
- **FR-007**: The browser test guide MUST say how to make a test run on its own.
- **FR-008**: No app behaviour, database or dependency changes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 5 consecutive runs of the whole suite, TC-004 passes 5 times without being retried.
- **SC-002**: In every run, TC-004 starts after the last other test ends.

## Assumptions

- Each test run uses its own database, so nothing outside the run adds sets while it runs.
- The duplicate ticket SCRUM-69 is already Done and needs no work.
