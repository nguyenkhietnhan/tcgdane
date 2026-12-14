# Feature Specification: Tidy the SCRUM-23 set browsing Playwright tests

**Feature Branch**: `tickets/SCRUM-53`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-53: Tidy the SCRUM-23 set browsing Playwright tests. Test-quality task: remove unused imports, strengthen TC-004 and TC-014, make the seed clean up after a failed run, close browser contexts safely in TC-010, and run the seeded specs several times in CI to check they are stable. Full report: planning/tickets/SCRUM-53.md"

## Clarifications

### Session 2026-12-14

- Q: Which specs does the CI repeat run cover, and with what settings? → A: The seeded specs under the sets regression folder and the SCRUM-23 ticket folder, with 3 repeats and no retries, as one extra step; the normal run is unchanged.
- Q: What if the TC-004 flake still shows up in the repeat run? → A: It is raised as a separate bug; this ticket is not widened.
- Q: What should seed cleanup remove? → A: Only what that call created (never a game that existed before), then the original error is reported.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A failed seed leaves no data behind (Priority: P1)

As the developer, when preparing test data for a set browsing test fails halfway, I want everything already created to be removed, so that later runs do not see leftover sets and fail for the wrong reason.

**Why this priority**: Leftover sets are a likely cause of the one-off TC-004 failure seen in the SCRUM-50 regression run, so this has the most value.

**Independent Test**: Make a later step of the seed fail on purpose, then check no game, set or card created by that run remains.

**Acceptance Scenarios**:

1. **Given** a seed that creates a new game and sets, **When** a later request fails, **Then** the game, sets and any cards already created are deleted and the original error is still reported.
2. **Given** a seed that puts sets into an existing game, **When** a later request fails, **Then** the sets and cards it created are deleted and the existing game is left alone.
3. **Given** a seed that succeeds, **When** the test finishes, **Then** cleanup works as before.

---

### User Story 2 - Stronger checks in two tests (Priority: P2)

As the developer, I want the sets list test to check the previous-page control on page 2, and the card link test to compare the opened address with the link the user selected, so that these tests fail when the behaviour breaks.

**Why this priority**: Closes real gaps in what the tests prove.

**Independent Test**: Run the two tests; each passes against the current app and contains the new check.

**Acceptance Scenarios**:

1. **Given** more than 24 sets, **When** the visitor goes to page 2 of the Sets page, **Then** the previous-page control is shown, as well as the page text.
2. **Given** a set with a card, **When** the visitor selects the card, **Then** the address opened is exactly the address in the link they selected, not only one that matches the card address pattern.

---

### User Story 3 - Tidier test code (Priority: P3)

As the developer, I want unused imports removed and browser contexts always closed, so that the tests are clean and do not leak browser resources when a step fails.

**Why this priority**: Small hygiene fixes.

**Independent Test**: Lint and type check pass; the page-in-address test closes both contexts even when an assertion fails.

**Acceptance Scenarios**:

1. **Given** the specs TC-006, TC-007, TC-009, TC-014, TC-016 and TC-019 of SCRUM-23, **When** they are read, **Then** none imports a helper it does not use.
2. **Given** the page-in-address test (TC-010), **When** a step fails, **Then** its browser contexts are still closed.

---

### User Story 4 - Stability is checked in CI (Priority: P3)

As the developer, I want the seeded set browsing specs to run several times in a row in CI, so that a flaky test shows up before it blocks someone else.

**Why this priority**: The specs have only run once in CI so far.

**Independent Test**: The CI end-to-end job contains a step that runs the seeded specs three times with no retries, and it passes.

**Acceptance Scenarios**:

1. **Given** the end-to-end CI job, **When** it runs, **Then** the seeded specs in the sets regression folder and the SCRUM-23 ticket folder are run three times each with no automatic retries, and all runs pass.
2. **Given** the normal end-to-end run, **When** the job runs, **Then** it is unchanged.

### Edge Cases

- A seed fails after the game was created but before any set exists: the game (if the seed created it) is still deleted.
- Cleanup itself fails (for example a request error): the original seed error is the one reported.
- Repeated runs use unique tags, so repeats do not clash with each other.
- If the TC-004 flake still appears in the repeat run, it is raised as a separate bug; this ticket is not widened.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The listed SCRUM-23 specs MUST NOT import helpers they do not use.
- **FR-002**: The TC-004 test MUST check that the previous-page control is shown on page 2, in addition to its existing checks.
- **FR-003**: The TC-014 test MUST compare the opened card address with the address of the card link that was selected.
- **FR-004**: When test data preparation fails after anything was created, it MUST delete what that call created and then report the original error.
- **FR-005**: Test data preparation MUST NOT delete a game that existed before it ran.
- **FR-006**: The TC-010 test MUST close its browser contexts even when a step fails.
- **FR-007**: The end-to-end CI job MUST run the seeded specs three times with no retries, in a step separate from the normal run.
- **FR-008**: No test may be skipped, loosened or removed; all specs MUST pass in the end-to-end CI job.

### Key Entities

- **Seeded test data**: a game (new or existing), its sets, cards and variants, created for one test and named from a unique tag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a seed that fails on purpose, 0 rows from that run remain.
- **SC-002**: All set browsing specs pass 3 out of 3 repeated runs in CI with no retries.
- **SC-003**: Lint and type check report 0 errors and 0 unused imports in the touched specs.
- **SC-004**: The number of tests is the same as before, and none is skipped.

## Assumptions

- The repeat step covers the specs under the sets regression folder and the SCRUM-23 ticket folder (auto-accepted in the analysis report, section 9).
- A failure of the TC-004 test that persists in the repeat run becomes a separate bug.
- The previous-page control already exists in the app; no app change is needed.
- No change to the plan, CSV or PRD is needed; this ticket is a follow-up outside the plan.
