# Feature Specification: Show the set name in the browser tab title

**Feature Branch**: `tickets/SCRUM-51`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-51: Show the set name in the browser tab title on the set page. Unknown code keeps the not-found page and falls back to the plain title."

## Clarifications

### Session 2026-12-14

- Q: Should a failed set lookup change the title or the page? → A: Only the title falls back to "Set | TCG Dane"; the page keeps its own error handling (analysis section 9, auto-accepted).
- Q: Does the page number change the title? → A: No.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tell set tabs apart (Priority: P1)

A collector opens a set page. The browser tab, history entry and bookmark show the set's name followed by the site name, so several set pages can be told apart.

**Why this priority**: This is the whole ticket: today every set page has the same title "Set | TCG Dane".

**Independent Test**: Open the page of an existing set and read the page title.

**Acceptance Scenarios**:

1. **Given** a set named "Scarlet & Violet" exists, **When** a visitor opens its set page, **Then** the page title is "Scarlet & Violet | TCG Dane".
2. **Given** two different sets, **When** a visitor opens both, **Then** the two titles differ.
3. **Given** a set with several pages of cards, **When** a visitor opens any page of it, **Then** the title is the same.

---

### User Story 2 - Unknown set keeps working (Priority: P2)

A visitor opens a set page for a code that does not exist, or the set cannot be read. The page still behaves as before, and the title never breaks it.

**Why this priority**: The title lookup must not make the page worse.

**Independent Test**: Open a set page with an unknown code and check for the not-found page and the plain title.

**Acceptance Scenarios**:

1. **Given** no set has the code in the address, **When** a visitor opens it, **Then** the not-found page is shown and the title is "Set | TCG Dane".
2. **Given** the set cannot be read (for example the database is unreachable), **When** the title is worked out, **Then** it is "Set | TCG Dane" and the page shows its usual error handling.

### Edge Cases

- Unknown code: not-found page, plain title.
- Set lookup fails: plain title, no extra error from the title.
- Page number in the address (`?page=2`) does not change the title.
- Set names with special characters (such as "&") are shown as written.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The title of a set page for an existing set MUST be "<Set name> | TCG Dane".
- **FR-002**: The title for an unknown code, or when the set cannot be read, MUST be "Set | TCG Dane".
- **FR-003**: An unknown code MUST still show the not-found page.
- **FR-004**: The title MUST NOT depend on the page number.
- **FR-005**: Automated tests MUST cover an existing set, an unknown code and a failed lookup.

### Key Entities

- **Set**: a Pokémon TCG set with a code and a name; the name is shown in the title.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of set pages for existing sets show the set's own name in the title.
- **SC-002**: Opening an unknown set code still shows the not-found page in every case.
- **SC-003**: Two set pages opened in two tabs can be told apart by tab title alone.

## Assumptions

- The set page and the lookup of a set by code already exist (SCRUM-23, Done).
- The site name "TCG Dane" comes from the existing site title setting.
- A failed lookup falls back silently for the title only; the page body keeps its own error handling (auto-accepted in `planning/tickets/SCRUM-51.md` section 9).
- The set is read a second time for the title; sharing the result is out of scope.
- Descriptions, social-sharing tags and other metadata are out of scope.
