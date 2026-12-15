# Feature Specification: Clear the Vercel build warnings on dev

**Feature Branch**: `tickets/SCRUM-73`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "SCRUM-73: Remove the warnings we can fix in the Vercel build log of `dev` (Node version mismatch, MODULE_TYPELESS_PACKAGE_JSON) and record the one we cannot (`npm warn Unknown env config \"cache-dir\"`)."

## Clarifications

### Session 2026-12-16

- Q: How is the `cache-dir` warning "confirmed" as Vercel-injected? → A: Grep the repo (no setting), then record it in a Jira comment as assumed Vercel-injected, not fixable here, left as is (from the ticket analysis, section 9).
- Q: What if `"type": "module"` breaks `__dirname` in `vitest.config.ts` or tests? → A: Run all checks; replace `__dirname` with `import.meta.dirname` only where something breaks.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - No module-type warning, no suppression flag (Priority: P1)

The owner (and CI) runs the build and the helper scripts. The module type of the web app is stated explicitly, so Node no longer prints the typeless-package warning and no command needs a flag to hide it.

**Why this priority**: This is the part of the ticket that is code; everything else is a setting or a note.

**Independent Test**: Run `npm run build`, `npm run import:catalog` (usage error path), the release version script, lint, typecheck and tests; none prints `MODULE_TYPELESS_PACKAGE_JSON` and none passes `--disable-warning`.

**Acceptance Scenarios**:

1. **Given** the web app declares its module type, **When** `npm run build` runs, **Then** it completes successfully with no module-type warning.
2. **Given** the flag is removed from the `build`, `import:catalog` and `time:search` scripts and from the release workflow, **When** each script runs, **Then** it still starts and behaves as before, with no warning.
3. **Given** config files and tests that used CommonJS-only features (such as `__dirname`), **When** lint, typecheck and tests run locally and in CI, **Then** they all pass.

---

### User Story 2 - Vercel build log has no Node version warning (Priority: P2)

The owner sets the Vercel project Node.js Version to 24.x so it matches `engines`. A new build of `dev` no longer prints the Node version warning (3 times before).

**Why this priority**: Cosmetic, and a manual dashboard change that only the owner can do; it cannot be checked until after the merge.

**Independent Test**: After the setting is changed and a new `dev` build runs, read its build log: no Node version warning.

**Acceptance Scenarios**:

1. **Given** the project Node.js Version is 24.x, **When** a new `dev` build runs, **Then** its log shows no Node version warning.

---

### User Story 3 - The `cache-dir` warning is documented (Priority: P3)

The `npm warn Unknown env config "cache-dir"` warning (2 times) is explained so nobody spends time on it again.

**Why this priority**: Documentation only.

**Independent Test**: The repository has no setting for it; the ticket has a comment giving cause and decision.

**Acceptance Scenarios**:

1. **Given** a search of the repository for `cache-dir`, **When** it finds no setting, **Then** a ticket comment records that the warning is assumed to come from the Vercel build environment, is not fixable here, and is left as is.

### Edge Cases

- Config or test files written for CommonJS (`vitest.config.ts` and two tests use `__dirname`) must keep working once the module type is explicit; replace the CommonJS-only usage only where something breaks.
- The release workflow runs `next-version.ts` outside `npm`; it must run without the flag too.
- The Vercel setting cannot be verified before merge; the ticket stays accurate by listing it as a manual step.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The web app MUST declare its module type explicitly.
- **FR-002**: No script, workflow or document MUST use `--disable-warning=MODULE_TYPELESS_PACKAGE_JSON`.
- **FR-003**: Lint, type check, tests and `npm run build` MUST pass locally and in CI after the change.
- **FR-004**: The `build`, `import:catalog`, `time:search` scripts and the release version script MUST still work as before.
- **FR-005**: The owner MUST be told, in the pull request, to set the Vercel Node.js Version to 24.x (manual step).
- **FR-006**: The `cache-dir` warning MUST be documented in the Jira ticket (cause and decision).

### Key Entities

None.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero occurrences of the module-type warning in local and CI build output.
- **SC-002**: Zero occurrences of the flag in the repository.
- **SC-003**: All existing automated checks pass (100%).
- **SC-004**: After the owner's setting change, a new `dev` build log has zero Node version warnings.
- **SC-005**: The `cache-dir` decision is written in the ticket.

## Assumptions

- The `cache-dir` warning is injected by Vercel's build environment (not set in the repo); this cannot be proven from the repo and is recorded as an assumption.
- The Vercel dashboard change and the log check are manual owner steps after merge.
- No other behaviour of the app changes.
