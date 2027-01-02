# Feature Specification: Vibe Host builds with Node 24

**Feature Branch**: `tickets/SCRUM-158`
**Created**: 2026-12-25
**Status**: Draft
**Input**: SCRUM-158; `planning/tickets/SCRUM-158.md` (section 9 holds the owner's answer)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The host uses the tested Node version (Priority: P1)

The owner redeploys the website and the host builds and runs it with the same Node major version that is used for development and in CI.

**Why this priority**: It is the whole ticket. The dry run built with Node 22.

**Independent Test**: Redeploy from `dev` and read the build log.

**Acceptance Scenarios**:

1. **Given** the change is in `dev`, **When** the owner redeploys, **Then** the build log shows Node 24 and no `EBADENGINE` warning.
2. **Given** that deploy, **When** the site is opened, **Then** Home, `/explore` and `/sets` show data.

### User Story 2 - The version declarations cannot drift apart (Priority: P2)

A developer who changes the Node version in only some places is told by the test run.

**Why this priority**: The same number is now written in several files.

**Independent Test**: Change one declaration to another major version and run the tests.

**Acceptance Scenarios**:

1. **Given** all declarations name 24, **When** the tests run, **Then** they pass.
2. **Given** one declaration names another major, **When** the tests run, **Then** they fail and name that file.

### Edge Cases

- The host does not read the version file either: the required version stays 24, the ticket stays not Done, and the next step is a host setting or a question to MatBao.
- The host builds from the repository root or only from the app folder: both have a version file.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository root and `apps/web` MUST each have a `.nvmrc` naming Node 24.
- **FR-002**: Every existing `engines` declaration MUST stay as it is.
- **FR-003**: An automated test MUST fail when the major version differs between the two `.nvmrc` files, the `engines` of the root, `apps/web` and `e2e/web` packages, and any `node-version` in `.github/workflows`.
- **FR-004**: The dry-run steps MUST say that the redeployed build log has to show Node 24 and no `EBADENGINE` warning.
- **FR-005**: A clean install, lint, type check, tests and build MUST pass locally.

## Success Criteria *(mandatory)*

- **SC-001**: The redeployed build log shows Node 24 and no `EBADENGINE` warning (owner's step).
- **SC-002**: A mismatched version declaration is caught before merge.

## Assumptions

- Which file the host reads is unknown until the redeploy; no public documentation was found.
- The redeploy happens after the merge into `dev`, so SCRUM-158 is not Done at the merge.

## Clarifications

### Session 2026-12-25

- Q: Merge before the host is checked? → A: Yes (owner). The ticket stays not Done until the log shows Node 24.
- Q: Where does the version file go? → A: `apps/web` and the repository root (owner's approval of the proposed build).
