# Feature Specification: Delivery Pipeline (F-01: Repo, CI/CD, Hosting)

**Feature Branch**: `tickets/SCRUM-13`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "SCRUM-13 from planning\tickets\SCRUM-13.md"

**Ticket**: SCRUM-13 (story F-01), Sprint 0, 3 points, Must, epic SCRUM-5. Readiness report: `planning/tickets/SCRUM-13.md`.

This is a technical setup task. Its user is the owner, who is the only person building and running TCG Dane. It has no feature for end users.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A merged change goes live by itself (Priority: P1)

The owner merges a change into the main line of code, and the live site updates without any manual deployment step.

**Why this priority**: Without a live site and an automatic way to update it, no later story can be released.

**Independent Test**: Merge a visible text change and see it on the production address.

**Acceptance Scenarios**:

1. **Given** an application skeleton with one placeholder page, **When** a change is merged into `main`, **Then** the production address shows the change without further action from the owner.
2. **Given** a change that cannot be built, **When** it reaches the hosting service, **Then** the previous production version stays online and the failure is visible to the owner.

---

### User Story 2 - Bad changes are caught before release (Priority: P2)

Every proposed change is checked automatically for code style errors, type errors and failing tests, so the owner learns about a problem before merging it.

**Why this priority**: With one person doing every role, automated checks replace a second reviewer. The Definition of Done requires green checks.

**Independent Test**: Open a pull request with a deliberately failing test and see the checks fail. Fix it and see them pass.

**Acceptance Scenarios**:

1. **Given** an open pull request, **When** it is opened or updated, **Then** lint, type check and tests run and each result is shown on the pull request.
2. **Given** a push to `main`, **When** it arrives, **Then** the same checks run.
3. **Given** a change that breaks any one check, **When** the checks finish, **Then** the overall result is a failure, and the owner does not merge it.

---

### User Story 3 - Each pull request can be tried on its own address (Priority: P3)

The owner opens a pull request and gets a separate preview address showing that version of the application, without touching production.

**Why this priority**: The Definition of Done requires a manual smoke test on a preview before a story is Done.

**Independent Test**: Open a pull request with a visible change, load its preview address, and confirm production is unchanged.

**Acceptance Scenarios**:

1. **Given** a new pull request, **When** its preview build finishes, **Then** a preview address is shown on the pull request and loads that version.
2. **Given** an open pull request, **When** it is updated, **Then** the preview shows the latest version.
3. **Given** an open pull request, **When** its preview is live, **Then** production does not show the unmerged change.

---

### User Story 4 - Secrets stay out of the code, and the setup is documented (Priority: P4)

The owner keeps passwords and keys outside the repository, and can find the commands and required setting names written down.

**Why this priority**: A leaked key is hard to undo. The feature may hold no real secret yet, so the rule has to be in place before the first one arrives.

**Independent Test**: Create a local secrets file with a dummy value and confirm it cannot be committed by accident. Follow the documented commands from a fresh copy of the repository.

**Acceptance Scenarios**:

1. **Given** a local environment file with values, **When** the owner lists pending changes, **Then** the file is not offered for commit.
2. **Given** the repository, **When** the owner reads the example environment file, **Then** it lists every required variable name with no real values.
3. **Given** a fresh copy of the repository, **When** the owner follows the documented commands, **Then** the application runs, builds, and passes lint, type check and tests.

---

### Edge Cases

- Checks and hosting work independently, so a change with failing checks could still be deployed if it were merged or pushed straight to `main`.
- The hosting or repository plan may not be able to enforce passing checks on a private repository. The merge rule then relies on the owner.
- A secrets file is committed before the ignore rules cover it. The ignore rules must be in place first.
- Creating the application skeleton in a non-empty repository could overwrite existing files. `README.md`, `CLAUDE.md`, `planning/` and tool configuration must be preserved.
- The test step passes while running no tests. This must not count as a pass.
- Preview addresses may require signing in to the hosting service. This is acceptable, because only the owner needs them.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository MUST contain a runnable application skeleton with at least one placeholder page, and no product features.
- **FR-002**: A change merged into `main` MUST be deployed to the production address automatically.
- **FR-003**: A failed deployment MUST leave the previous production version online.
- **FR-004**: Each pull request MUST get its own preview address that reflects its latest version.
- **FR-005**: Lint, type check and tests MUST run automatically on every pull request and every push to `main`.
- **FR-006**: The check run MUST fail if any of lint, type check or tests fails, or if no tests are run.
- **FR-007**: The test suite MUST include at least one real test.
- **FR-008**: Changes MUST reach `main` through a pull request and be merged only when the checks pass. Where the platform cannot enforce this at no cost, it MUST be documented as the owner's working rule.
- **FR-009**: Environment files holding values MUST be excluded from version control, except an example file that lists variable names only.
- **FR-010**: Real secret values MUST be set only in local environment files and in the settings of the services that use them. No secret may be committed.
- **FR-011**: Every service used by the pipeline MUST be on a free plan (PRD D12).
- **FR-012**: The commands to run, build, lint, type check and test MUST be documented in `CLAUDE.md`, and the status in `README.md` MUST reflect that F-01 has landed.
- **FR-013**: The setup MUST preserve the existing planning documents and tool configuration.

### Out of Scope

- Database schema and Supabase setup (F-02).
- Application shell, navigation and error monitoring (F-04).
- The price data spike (F-03) and the scheduled price job.
- End-to-end tests (Q-01).
- A custom domain name. The hosting service's default address is enough.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A merged change is visible on the production address within 10 minutes, with no manual step.
- **SC-002**: 100% of pull requests show check results and a preview address within 10 minutes of being opened or updated.
- **SC-003**: A deliberately introduced lint error, type error and failing test are each reported as a failed check.
- **SC-004**: No secret value appears anywhere in the repository history.
- **SC-005**: The monthly cost of the pipeline is zero.
- **SC-006**: From a fresh copy of the repository, the documented commands alone are enough to run and verify the application in under 15 minutes.

## Assumptions

- The private GitHub repository `nguyenkhietnhan/tcgdane` with default branch `main` already exists, so no repository is created.
- The planned stack in the constitution (hosting on Vercel) applies. The choice of test runner and check service is left to the implementation plan.
- A Vercel account linked to GitHub exists or can be created. This was unknown when the ticket was analyzed, and it blocks completion but not the start.
- A failing check should keep a change out of production. This resolves open question 1 of the readiness report with its proposed answer.
- The hosting free plan is suitable while the MVP has no billing (D6). Its terms were not verified and should be checked in planning.
- The Definition of Done condition on Sentry errors cannot be checked until F-04 adds Sentry. No analytics event applies.
- The target date is 2026-12-11, the end of Sprint 0.
- This story has no dependencies. F-02 and F-04 depend on it.
