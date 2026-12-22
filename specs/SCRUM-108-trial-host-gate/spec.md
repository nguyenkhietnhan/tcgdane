# Feature Specification: Trial host gate (option A or B)

**Feature Branch**: `tickets/SCRUM-108`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "SCRUM-108" (H-01: answer Q1-Q6 on the 7-day trial, run an empty Next.js app and a Postgres database, decide option A or B)

This is a spike: it buys knowledge and changes nothing for collectors. Sources: Jira SCRUM-108, `planning/tickets/SCRUM-108.md`, `planning/vibehost-migration-plan.md`.

- **Option A**: keep the current database and sign-in service and move only the web app to the new host.
- **Option B**: move the database and sign-in to the new host as well.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Know whether the database and sign-in can move (Priority: P1)

As the owner, I want to know from the free trial whether the host can keep each collector's data isolated and let the daily data jobs write to it, so that I do not start migration work that cannot be finished.

**Why this priority**: these two answers decide between option A and B, and all database work waits for them.

**Independent Test**: read the recorded answers to Q1 and Q2 and the evidence for each; both say "yes", "no" or "partly" with the limit named, and come from a test on the trial.

**Acceptance Scenarios**:

1. **Given** a trial database, **When** each database ability the current data isolation relies on is tried, **Then** each one is recorded as works or fails, with the message returned.
2. **Given** the same database, **When** a machine outside the host, including the service that runs the daily jobs, tries to connect, **Then** the result and any address restriction are recorded.
3. **Given** outside connections are refused, **When** the host's scheduled jobs are checked, **Then** a test job either runs on a schedule and writes to the database (option B stays possible) or it does not (fall back to option A).

---

### User Story 2 - See the app and database running on the host (Priority: P2)

As the owner, I want an empty app and a database running on the host, so that I know the platform can deploy our kind of app before I move the real one.

**Why this priority**: a host that allows the database but cannot run the app is no use, but this is less likely than a database limit.

**Independent Test**: open the trial app's public address and see a value read from the trial database.

**Acceptance Scenarios**:

1. **Given** the trial account, **When** the empty app is deployed from a code repository using the same major versions as the real app, **Then** it answers over HTTPS and shows a value read from the trial database.
2. **Given** the real app lives in a subfolder of a larger repository, **When** the deploy settings are examined, **Then** it is recorded whether the host can build from that layout.

---

### User Story 3 - Decide with the costs and limits in view (Priority: P3)

As the owner, I want the remaining host limits written down and my decision recorded, so that later tickets start from one agreed answer.

**Why this priority**: these answers change cost and follow-up work more than feasibility.

**Independent Test**: the migration plan has an answer to each of Q3 to Q6 and the Decisions table shows a state for N6, N7 and N11.

**Acceptance Scenarios**:

1. **Given** the trial and the host's support, **When** scheduled jobs, software versions, price and limits, and email sending are checked, **Then** each has a written answer marked `[Observed]`, `[Inferred]` or `[Unknown]`, with its source.
2. **Given** all six answers, **When** the owner decides, **Then** N6, N7 and N11 are each recorded as confirmed, rejected or replaced, and option A or B is named.
3. **Given** the host cannot send email, **When** the answers are recorded, **Then** a sending service is named with its cost.

---

### Edge Cases

- A database ability works only partly (for example roles can be created but not one that bypasses row-level security): record what fails and what the workaround would cost before deciding.
- Outside access is refused and option B depends on scheduled jobs: Q3 then needs a test on the trial, not only a written answer.
- Support has not replied by the decision date: the item is marked `[Unknown]`; Q1, Q2 (and Q3 when Q2 is "no") may not stay unknown if option B is chosen.
- The trial ends and the account is suspended: evidence must already be in the repository.
- The trial asks for a payment card or personal details: only the owner enters them.
- Both options are rejected: the app stays where it is and the move is re-planned.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each of Q1 to Q6 MUST have a written answer in `planning/vibehost-migration-plan.md`, with a tag (`[Observed]`, `[Inferred]` or `[Unknown]`), a source and a date.
- **FR-002**: Q1, Q2 and the software versions in Q4 MUST be tested on the trial. Q3, Q5 and Q6 MAY rest on the host's written answer, except that Q3 MUST also be tested when Q2 is "no".
- **FR-003**: The Q1 test MUST cover creating the three access roles the data isolation uses, letting the data-job role bypass row-level security, the app switching into a user role, enabling row-level security with a rule, functions that run with their owner's rights, and the one database extension the current database needs.
- **FR-004**: An empty app and a database MUST run on the trial host, the app reading from the database.
- **FR-005**: The answers MUST also record the storage limit per database compared with the current database size plus planned price history, and how a backup is taken and restored.
- **FR-006**: The answers MUST record the renewal price, the minimum term and the date the promotion ends.
- **FR-007**: The owner MUST state a state for N6, N7 and N11 and name option A or B; `planning/tcgdane-prd-v3.md` and the migration plan MUST say the same.
- **FR-008**: Option B MUST stay possible when the database refuses outside connections, if the host can run the daily data jobs on a schedule itself. It MUST fall back to option A on this ground only when neither works. The database abilities of FR-003 are a separate condition.
- **FR-009**: Passwords, keys and connection details MUST NOT appear in the repository, the Jira ticket or chat.
- **FR-010**: Nothing MUST be paid for during this work, and the trial MUST hold no real user data.
- **FR-011**: Planning text that the trial or the analysis shows to be wrong (number of database change files, extension names, backup claim) MUST be corrected.
- **FR-012**: The real app and its database MUST stay unchanged.
- **FR-013**: The fallback rule of FR-008 (owner, 2026-12-21) MUST replace the older "Q1 or Q2 is no" wording in N11, the migration plan, the v3 sprint plan, the constitution and `CLAUDE.md`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 6 of 6 host questions have a written answer, and none that the chosen option depends on is `[Unknown]`.
- **SC-002**: The owner's A or B decision is recorded by 2026-12-23, leaving time for the database work in Sprint 1.
- **SC-003**: The trial app answers at a public address with data from the trial database.
- **SC-004**: Money spent is 0 VND.
- **SC-005**: Someone who reads only the migration plan can tell which option was chosen and why.

## Assumptions

- The owner creates the trial account; the 7 days start then.
- The trial has the Basic plan's limits. If it does not, the difference is recorded.
- The trial app is throwaway and is kept outside `apps/web/`.
- The decision date of 2026-12-23 is a proposal.
- Staying entirely on the current hosting is not one of the planned options; it applies only if both are rejected.
- Moving existing user data is out of scope (N10).
