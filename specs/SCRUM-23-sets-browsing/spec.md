# Feature Specification: Sets browsing

**Feature Branch**: `tickets/SCRUM-23`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-23 C-03 Sets browsing. As a user, I want to browse by set. Sets page lists sets by release date. A set page lists its cards. Pagination or infinite scroll works."

## Clarifications

### Session 2026-12-14

- Q: Should the Sets page itself be paginated, or show all sets on one page? → A: Paginated, 24 sets per page, numbered pages in the address, same as a set's card list.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See all sets, newest first (Priority: P1)

A visitor, signed in or not, opens the Sets page and sees every Pokémon set in the catalog, with the most recently released set first.

**Why this priority**: It is the entry point for browsing without a search query.

**Independent Test**: Open the Sets page with the catalog imported; the sets appear newest first and each one links to its own page.

**Acceptance Scenarios**:

1. **Given** the catalog has sets with different release dates, **When** a visitor opens the Sets page, **Then** the sets are listed from the newest release date to the oldest (across pages).
2. **Given** several sets share a release date, **When** the list is shown, **Then** they appear in alphabetical order of name.
3. **Given** a set has no release date, **When** the list is shown, **Then** it appears after all sets that have a date.
4. **Given** a visitor is not signed in, **When** they open the Sets page, **Then** they see the full list with no sign-in prompt.
5. **Given** the catalog has no sets, **When** a visitor opens the Sets page, **Then** they see an empty-state message.

---

### User Story 2 - See the cards of a set (Priority: P1)

A visitor opens a set and sees the cards in it, in card-number order, with image, name, number and rarity.

**Why this priority**: It is the point of browsing by set.

**Independent Test**: Open a set from the Sets page; its cards are listed in number order and each links to its card page.

**Acceptance Scenarios**:

1. **Given** a set with cards, **When** a visitor opens it, **Then** they see the set name, release date and the set's cards with image, name, number and rarity.
2. **Given** card numbers such as 2 and 10, **When** the cards are listed, **Then** 2 comes before 10.
3. **Given** a set that also has sealed products, **When** its cards are listed, **Then** only cards are shown.
4. **Given** a set with no cards, **When** a visitor opens it, **Then** they see an empty-state message.
5. **Given** a card in the list, **When** the visitor selects it, **Then** they go to that card's page.
6. **Given** a set code that does not exist, **When** a visitor opens its address, **Then** they see the "not found" page.

---

### User Story 3 - Move through long lists (Priority: P1)

A visitor can move through a set with many cards, and through the long list of sets, without loading everything at once.

**Why this priority**: Large sets have hundreds of cards; the acceptance criteria require that paging works.

**Independent Test**: Open a set with more cards than fit on one page; use the page controls to reach every card exactly once.

**Acceptance Scenarios**:

1. **Given** a set with more than 24 cards, **When** it is opened, **Then** the first 24 cards are shown with controls to go to the next and previous page.
2. **Given** the visitor is on page 2, **When** they copy the address and open it elsewhere, **Then** they land on page 2.
3. **Given** the visitor is on the last page, **When** they look at the controls, **Then** there is no next-page control.
4. **Given** a page number beyond the last page or not a positive whole number, **When** the address is opened, **Then** the "not found" page is shown.
5. **Given** paging through all pages of a set, **When** the cards are collected, **Then** every card appears once and none is repeated.
6. **Given** the catalog has more than 24 sets, **When** a visitor opens the Sets page, **Then** the first 24 sets are shown with page controls, and paging reaches every set exactly once.

### Edge Cases

- The catalog data cannot be read: an error message with a way to retry is shown instead of an empty list, and the error is reported to monitoring without personal data.
- A set with no release date: listed last, with no date shown.
- A card with no image, number or rarity: shown with a placeholder or blank, never a broken layout.
- A card link leads to a page that may not exist yet (card page is a separate ticket).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Sets page MUST list every set in the catalog (over its pages), newest release date first, sets without a date last, ties in alphabetical order of name.
- **FR-002**: Each set in the list MUST show its name, release date (when known) and number of cards, and link to its set page.
- **FR-003**: A set page MUST show the set's name and release date and list the set's cards (not sealed products) in natural card-number order.
- **FR-004**: Each card in a set page MUST show image, name, number and rarity, and link to the card's page.
- **FR-005**: A set page MUST show 24 cards per page, with next and previous controls and the current page in the address so it can be shared.
- **FR-006**: An unknown set code, or a page number that is out of range or not a positive whole number, MUST show the "not found" page.
- **FR-007**: The Sets page and set pages MUST be available without signing in, and MUST show no sign-in prompt.
- **FR-008**: Empty lists and read failures MUST show the shared empty and error states; failures MUST be reported to monitoring without personal data.
- **FR-009**: The Sets page MUST also show 24 sets per page with next and previous controls and the current page in the address, so every set is reachable; an out-of-range or invalid page number MUST show the "not found" page.

### Key Entities

- **Set**: a release of cards with a code, name and optional release date.
- **Card**: a catalog product of type card in one set, with name, number, rarity and image.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can go from the Sets page to the cards of a chosen set in two selections or fewer.
- **SC-002**: 100% of cards in a set are reachable by paging, each exactly once.
- **SC-003**: Both pages show their content within 2 seconds on a normal connection for a set of 300 cards.
- **SC-004**: A visitor who is not signed in can complete the whole flow.

## Assumptions

- Sets are Pokémon sets already imported by the catalog import (C-01); no import changes are needed.
- Catalog data is public, so no new access rules are needed.
- Card pages come with a separate ticket (C-04); card links may show "not found" until then.
- Sealed products are not browsed in the MVP.
- English only; prices are not shown here.
