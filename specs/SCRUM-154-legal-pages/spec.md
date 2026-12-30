# Feature Specification: Terms, privacy and takedown pages

**Feature Branch**: `tickets/SCRUM-154`

**Created**: 2026-12-26

**Status**: Ready

**Input**: SCRUM-154 (launch feature L13, sprint plan story S-02). Text and contact address: `planning/legal/legal-text-draft.md`, approved as is by the owner on 2026-12-26.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the terms and the privacy policy (Priority: P1)

As a collector, I want to read the terms and the privacy policy, so that I know how the service works and how my data is used.

**Why this priority**: required before a public launch.

**Independent Test**: signed out, follow the footer links and read both pages.

**Acceptance Scenarios**:

1. **Given** any page, signed in or out, **When** the visitor follows "Terms of use" or "Privacy policy" in the footer, **Then** that page shows the owner's text, including its "Last updated" date.
2. **Given** a 360px or 1440px wide screen, **When** either page is open, **Then** the whole text can be read without sideways scrolling.
3. **Given** the sign-up page, **When** a visitor looks under the form, **Then** links to the terms and the privacy policy are there.

### User Story 2 - Report a problem or ask for removal (Priority: P1)

As a rights owner or visitor, I want to find a takedown contact, so that I can ask for material to be removed or report a problem.

**Why this priority**: the accepted image risk (D20) relies on it.

**Independent Test**: signed out, open the takedown page from the footer and from `/contact`.

**Acceptance Scenarios**:

1. **Given** any page, **When** the visitor follows "Takedown and contact" in the footer, **Then** the page shows the owner's text and contact@tcgdane.com as an email link.
2. **Given** the address `/contact`, **When** it is opened, **Then** the takedown page is shown.
3. **Given** the terms, **When** the visitor reads "Takedown requests", **Then** it links to the takedown page.

### Edge Cases

- A signed-out visitor is never asked to sign in for these pages.
- They stay readable when the database is unavailable.
- On a phone the footer and its links are not hidden behind the bottom section bar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST publish a terms page (`/terms`), a privacy page (`/privacy`) and a takedown and contact page (`/takedown`), public and without reading any user data.
- **FR-002**: `/contact` MUST lead to the takedown page.
- **FR-003**: The wording MUST be the owner's draft unchanged, without its status header, its operator header lines, the **[CHECK]** notes and the "(D20, D18)" reference; "[date of approval]" is shown as 26 December 2026.
- **FR-004**: Every page MUST show the owner's footer line and links to the three pages, keeping the build version.
- **FR-005**: The sign-up page MUST link to the terms and the privacy policy, with links only and no added consent wording.
- **FR-006**: The breadcrumb MUST name each of the three pages.
- **FR-007**: The contact address MUST be a link that opens an email.

## Success Criteria *(mandatory)*

- **SC-001**: From any page a visitor reaches each of the three pages with one click.
- **SC-002**: All three pages are readable at 360px and 1440px with no sideways scrolling.
- **SC-003**: Every sentence on the three pages is found in the owner's text, apart from page titles.

## Assumptions

- The **[CHECK]** items stay open until a lawyer has read the text; the owner settles them before public launch, not in this ticket.
- The mailbox contact@tcgdane.com is set up by the owner before launch.
- No analytics event beyond the existing page view.
- Out of scope: account deletion (built), a consent tick box, a tool for removing images, translations.
