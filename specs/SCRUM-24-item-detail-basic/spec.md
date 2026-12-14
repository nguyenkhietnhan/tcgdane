# Feature Specification: Item detail, basic

**Feature Branch**: `tickets/SCRUM-24`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-24 C-04 Item detail, basic. As a user, I want a card page. Shows image, set, number, rarity and all variants. Links back to the set. A price section placeholder exists."

## Clarifications

### Session 2026-12-14

- Q: Which variant details are shown? → A: Finish and language, plus grade when present (analysis section 9).
- Q: What does the price placeholder say? → A: A "Prices" section with "Prices coming soon" and no figures.
- Q: What happens for a sealed product id? → A: Not found; sealed pages are out of the MVP.
- Q: How are missing image, number or rarity shown? → A: Neutral image placeholder; number and rarity omitted or shown as a dash.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a card's details (Priority: P1)

A visitor opens a card from search results or from a set page and sees the card image, name, set, number, rarity and every variant of the card.

**Why this priority**: Every search result and set listing links to this page; without it those links lead nowhere.

**Independent Test**: Open the page for an imported card and check that image, name, set, number, rarity and all variants are shown.

**Acceptance Scenarios**:

1. **Given** an imported card with several variants, **When** a visitor opens its page, **Then** the image, name, set name, number, rarity and one entry per variant (finish and language) are shown.
2. **Given** a card with no image, number or rarity, **When** the page is opened, **Then** a neutral image placeholder is shown and the missing fields are omitted or shown as a dash, with no error.
3. **Given** a visitor who is signed out, **When** they open a card page, **Then** it is shown in full.

---

### User Story 2 - Go back to the set (Priority: P1)

From the card page the visitor follows a link to the card's set page.

**Why this priority**: Required by the ticket; it connects the card to the browsing flow.

**Independent Test**: Click the set name on a card page and land on that set's page.

**Acceptance Scenarios**:

1. **Given** a card page, **When** the visitor selects the set name, **Then** the set page for that card's set opens.

---

### User Story 3 - See where prices will appear (Priority: P2)

The card page has a "Prices" section that says prices are coming soon and shows no numbers.

**Why this priority**: Reserves the place for P-04 (price section and chart); no price data is needed now.

**Independent Test**: Open any card page and find the Prices section with the placeholder text.

**Acceptance Scenarios**:

1. **Given** any card page, **When** it is opened, **Then** a section headed "Prices" with the text "Prices coming soon" is visible and no price figures are shown.

---

### Edge Cases

- The id is not a positive whole number, or no product has it: the page is not found.
- The id belongs to a sealed product, not a card: the page is not found.
- A card has no variants: the variants area says so instead of being empty.
- The database cannot be read: an error message is shown and the error is reported without personal data.
- A card has many variants: all are listed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a public page for each card at `/cards/<id>`, available to signed-out visitors.
- **FR-002**: The page MUST show the card image, name, set name, number and rarity; missing values MUST NOT break the page.
- **FR-003**: The page MUST list every variant of the card, each with its finish and language, and its grade when it has one.
- **FR-004**: The set name MUST link to the card's set page.
- **FR-005**: The page MUST contain a "Prices" section with placeholder text and no price figures.
- **FR-006**: An unknown or invalid id, or the id of a sealed product, MUST give a not-found page.
- **FR-007**: A failure to read the data MUST show an error state and report the error without personal data.
- **FR-008**: The page title MUST include the card name and set name.
- **FR-009**: The page MUST show a loading state while it loads.

### Key Entities

- **Card (product of type card)**: name, number, rarity, image; belongs to one set.
- **Variant**: a finish, language and optional grade of a card; one card has many.
- **Set**: name and code; links to its set page.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From any search result or set page, a visitor reaches the card page in one click and sees its details without signing in.
- **SC-002**: 100% of cards in the catalog show all of their imported variants on their page.
- **SC-003**: From a card page, the visitor reaches the set page in one click.
- **SC-004**: Card pages show their content in the same time as the existing set pages under normal use.

## Assumptions

- Variant details shown are finish and language, plus grade when present; graded prices are out of the MVP (D18).
- Price placeholder text is "Prices coming soon"; P-04 replaces it.
- Sealed product pages are out of scope.
- Catalog data is already imported (C-01, Done) and readable by signed-out visitors.
- The image is shown as a plain image, as on the set page; no image loader is added.
- Search and set pages already link to `/cards/<id>`.
