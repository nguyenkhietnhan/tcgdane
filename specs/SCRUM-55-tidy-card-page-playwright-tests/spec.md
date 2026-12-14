# Feature Specification: Tidy the SCRUM-24 card page Playwright tests

**Feature Branch**: `tickets/SCRUM-55`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-55: Tidy the SCRUM-24 card page Playwright tests. Close small non-blocking findings from the SCRUM-24 Playwright review."

## Clarifications

### Session 2026-12-14

- Q: Should TC-005 accept a dash as well as omission? → A: No. Keep omission only and add a comment (analysis section 9).
- Q: How is TC-006 split? → A: Two tests in the same file: steps 1-2 always run, step 3 skips without seed variables (analysis section 9).
- Q: How is "no digits in Prices" scoped? → A: A Prices-section locator is added to the card page object; only that section is checked (analysis section 9).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Invalid card addresses are always checked (Priority: P1)

As the developer running the browser tests, I want the checks that `/cards/abc` and `/cards/0` show a not-found page to run on every machine, so that a missing database setup does not silently hide them. Only the check for a well-formed but unknown id needs the database.

**Why this priority**: It is the only change that adds coverage that is currently lost.

**Independent Test**: Run the TC-006 spec without the seed variables: the two invalid-address checks run and pass, the unknown-id check is reported as skipped. With the variables set, all three pass.

**Acceptance Scenarios**:

1. **Given** no seed variables, **When** the TC-006 spec runs, **Then** the `/cards/abc` and `/cards/0` checks run and pass, and the unknown-id check is skipped.
2. **Given** seed variables are set, **When** the spec runs, **Then** all three checks run and pass.

---

### User Story 2 - The Prices placeholder test rejects any price figure (Priority: P2)

As the developer, I want the TC-004 test to fail if the Prices section shows a dollar sign, the text `USD` or `VND`, or any digit, so that a price leaking in before the price feature exists is caught.

**Why this priority**: The current check (no `$`) is weaker than the case it covers.

**Independent Test**: Run TC-004: it passes on the current page ("Prices coming soon"). The Prices section contains none of `$`, `USD`, `VND` or a digit.

**Acceptance Scenarios**:

1. **Given** a card page with the placeholder, **When** the Prices section is read, **Then** the placeholder text is shown and it contains no `$`, `USD`, `VND` or digit.
2. **Given** the card's own number or set name contains digits, **When** the check runs, **Then** it looks only at the Prices section, so those digits do not fail it.

---

### User Story 3 - The suite documents its choices (Priority: P3)

As a future maintainer, I want the TC-005 test to say that the test case also allows a dash for a missing field while the test accepts only omission, and the e2e guide to say that card page tests reuse the browse seed helper, so that neither is rediscovered by accident.

**Why this priority**: Documentation only; no behaviour changes.

**Independent Test**: Read the TC-005 spec and `e2e/web/CLAUDE.md`.

**Acceptance Scenarios**:

1. **Given** the TC-005 spec, **When** it is read, **Then** a comment states the case allows "omitted or a dash" and the test asserts omission only.
2. **Given** `e2e/web/CLAUDE.md`, **When** it is read, **Then** one line says the card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids`.

### Edge Cases

- A test must not lose its case name or traceability (`SCRUM-24 TC-006`) when split.
- The digit check must not look at the whole page (the card number and set name may contain digits).
- Seeded data is still removed after each test that creates it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The TC-006 checks for `/cards/abc` and `/cards/0` MUST run without the seed variables; the unknown-id check MUST be skipped without them and run with them.
- **FR-002**: The TC-004 test MUST assert that the Prices section shows the placeholder and contains no `$`, no `USD`, no `VND` and no digit.
- **FR-003**: The TC-005 test MUST keep asserting that missing number and rarity are omitted, and MUST carry a comment that the case also allows a dash.
- **FR-004**: `e2e/web/CLAUDE.md` MUST contain one added line on the card page tests reusing `helpers/browse-seed.ts` with `variants` and `ids`.
- **FR-005**: No test may be skipped, deleted or loosened beyond FR-001; all other card page tests keep passing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With no seed variables, 2 of the 3 TC-006 checks run (previously 0).
- **SC-002**: The e2e type check and lint report no errors.
- **SC-003**: All card page tests pass in CI (the `e2e-web` job).
- **SC-004**: No app code, database or other tests change.

## Assumptions

- The Prices section can be selected on its own (a locator is added to the card page object if missing).
- TC-005 keeps omission-only (owner-agreed default in `planning/tickets/SCRUM-55.md` section 9); showing a dash would be a separate design change.
- TC-006 is split into two tests in the same file, both named for TC-006.
