# Feature Specification: Board, Definition of Done and Backlog Setup

**Feature Branch**: `tickets/SCRUM-17`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Board has the 6 columns. All stories exist with acceptance criteria and points. DoD is written down." (SCRUM-17, story F-05). Analysis and agreed answers: `planning/tickets/SCRUM-17.md`.

## Clarifications

### Session 2026-12-12

- Q: Should the plan-versus-CSV guard test be built? → A: Yes. It is small, and it protects the CLAUDE.md rule that story changes are made in both files. The analysis report only said "if cheap", and a short test over the two files is cheap.
- Q: How are Jira stories with missing or weak criteria fixed? → A: Add the plan's criteria text to the Jira description (plan is the reference, per CLAUDE.md). Only descriptions are edited; points, sprints, links and board settings are not changed unless they differ from the plan.
- Q: Where is the backlog comparison result recorded? → A: In the pull request description, as a short table of differences found and fixed (or "none").

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A written Definition of Done (Priority: P1)

As the owner, I want one written Definition of Done (DoD) that says what "finished" means for every ticket and how each point is checked, so that I and any later reviewer judge tickets by the same rule.

**Why this priority**: Every later ticket is moved to Code Review and In Testing against the DoD. Today it is a single line inside the sprint plan.

**Independent Test**: Open the DoD document from the README, from `CLAUDE.md` and from the sprint plan. Each link resolves, and the document's items match the sprint plan's DoD line.

**Acceptance Scenarios**:

1. **Given** the repository, **When** the owner follows the DoD link in the README, `CLAUDE.md` or the sprint plan, **Then** the same document opens.
2. **Given** the DoD document, **When** the owner reads it, **Then** each item (acceptance criteria met, CI green, deployed to preview, no new Sentry errors, analytics event where the PRD lists one) says how it is checked.
3. **Given** the DoD document, **When** the owner reads the board column meanings, **Then** *Code Review* and *In Testing* are defined as in the sprint plan.
4. **Given** the analytics item, **When** no analytics tool exists yet, **Then** the document marks it "applies once analytics exists".

---

### User Story 2 - A complete, consistent backlog (Priority: P1)

As the owner, I want every planned story to exist in Jira with acceptance criteria and points that match the sprint plan and backlog CSV, so that sprint planning and the Jira import can be trusted.

**Why this priority**: Stories without criteria cannot be built or tested, and plan, CSV and Jira that disagree cause wrong sprint decisions.

**Independent Test**: Compare the 34 stories in the sprint plan, the CSV and Jira by key, title, points, sprint and criteria. The comparison shows no differences.

**Acceptance Scenarios**:

1. **Given** the sprint plan lists 34 stories, **When** Jira is checked, **Then** each has one story issue, with points and sprint matching the plan.
2. **Given** a Jira story, **When** its description is read, **Then** it is non-empty and states testable conditions that match the plan's criteria.
3. **Given** a difference between Jira and the plan, **When** it is found, **Then** it is fixed in Jira, or in the plan and CSV together, and the result is recorded.
4. **Given** the plan and the CSV, **When** compared, **Then** story, points, sprint and dependencies agree.

---

### User Story 3 - The board has the six columns (Priority: P2)

As the owner, I want the board to show Backlog, To Do, In Progress, Code Review, In Testing and Done, so that ticket status is visible and matches the pipeline.

**Why this priority**: The owner confirmed on 2026-12-12 that the board already has them. The work is to record that and keep the DoD wording consistent with it.

**Independent Test**: Read the owner's confirmation in the analysis report and compare the column names with the DoD document.

**Acceptance Scenarios**:

1. **Given** the board, **When** its columns are listed, **Then** they are exactly the six above, each mapped to a status (owner confirmed).
2. **Given** the DoD document, **When** it names columns, **Then** the names are identical to the board's.

### Edge Cases

- A story exists in Jira but not in the plan, or the reverse: it is reported and fixed.
- A story has points in Jira but a different value in the plan: the plan and CSV are the reference, and the difference is fixed.
- The stray issue SCRUM-4 ("Subtask 2.1") has no parent and is not in the plan: it is left alone and reported to the owner. It is not deleted.
- The Jira status "To Do" has the category "In Progress" and sprint names differ ("Sprint 0", "S1"): cosmetic, left as is.
- Unscheduled story P-06 has no sprint by design.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The project MUST have one DoD document at `planning/definition-of-done.md`.
- **FR-002**: The DoD document MUST contain the sprint plan's DoD items and, for each, how it is checked.
- **FR-003**: The DoD document MUST define *Code Review* and *In Testing* as in the sprint plan, and name the six board columns.
- **FR-004**: The DoD MUST keep the "analytics event added" item and mark it "applies once analytics exists".
- **FR-005**: The README, `CLAUDE.md` and the sprint plan MUST each link to the DoD document.
- **FR-006**: Every story in the sprint plan MUST exist in Jira exactly once, with points and sprint matching the plan and CSV.
- **FR-007**: Every Jira story MUST have a non-empty description with testable conditions matching the plan. Gaps MUST be fixed by copying the plan's criteria into the Jira description, or in the plan and CSV together.
- **FR-008**: The sprint plan and the backlog CSV MUST agree on story, points, sprint and dependencies. A test MUST check this on every `npm test` run.
- **FR-009**: The result of the backlog comparison MUST be recorded (in the pull request).
- **FR-010**: The work MUST NOT delete Jira issues or change the board configuration.

### Key Entities

- **Definition of Done**: the checklist and column meanings that a ticket must satisfy.
- **Story**: a planned unit of work with key, title, criteria, points, sprint and dependencies. It appears in the plan, the CSV and Jira.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: One DoD document is reachable in one click from each of the three entry points (README, `CLAUDE.md`, sprint plan).
- **SC-002**: A comparison of all 34 stories across plan, CSV and Jira shows 0 differences in points and sprint, and 0 stories without criteria.
- **SC-003**: Every DoD item states a way to check it, so the owner can judge a ticket without asking anyone.
- **SC-004**: The six column names appear identically on the board, in the DoD document and in the sprint plan.

## Assumptions

- The owner confirmed the board has the six columns (analysis report, "Owner answers"), so no board change is needed.
- Jira itself is only read by the tools here, apart from fixing descriptions if a gap is found. Board settings are not touched.
- The sprint plan and CSV are the reference for story content, points and sprints (CLAUDE.md).
- The comparison covers the 34 stories (SCRUM-13 to SCRUM-46) and ignores epics and SCRUM-4.
- An earlier check found points and sprints in agreement. Criteria wording still has to be compared.
