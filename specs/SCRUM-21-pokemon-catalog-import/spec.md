# Feature Specification: Pokémon catalog import

**Feature Branch**: `tickets/SCRUM-21`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "SCRUM-21 (C-01): As the owner, I want the full Pokémon catalog in my database. Sets, cards and images import via script. The import is idempotent and can be re-run for new sets. Each card has set, number, rarity and variants (Normal, Holofoil, Reverse Holofoil and others) as separate variant records."

## Clarifications

### Session 2026-12-13

- Q: Where does the placeholder for a card with no image live? → A: The stored image address stays empty; the screens that show cards (C-02 to C-04) display the placeholder. (Source: schema allows an empty address; D18 "plan a placeholder".)
- Q: What variant does a card get when the source lists no finishes? → A: One variant with finish "Normal", so every card can be priced and held.
- Q: What are the stable keys that make re-runs safe? → A: The source's set ID identifies a set; the source's card ID identifies a card within its set; finish name (as TCGplayer spells it) identifies a variant of a card. English is the only language.
- Q: Does a failed card stop the whole run? → A: No. The run records the failure, continues with the next card, and ends with a failure status and the list of failed cards. A later run retries them.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Load the full catalog (Priority: P1)

The owner runs the import and the database then holds every Pokémon set and card from the catalog source (TCGdex, decided in D18), each with its set, number, rarity and image.

**Why this priority**: Search, sets browsing, card detail and price ingestion all need this data.

**Independent Test**: Run the import against an empty database and check that sets, cards, numbers, rarities and images are present and match the source.

**Acceptance Scenarios**:

1. **Given** an empty catalog, **When** the owner runs the import, **Then** every physical Pokémon set and each of its cards is stored with set, number, rarity and image.
2. **Given** a card the source has no image for, **When** the import runs, **Then** the card is still stored with an empty image address, and later screens show a placeholder.
3. **Given** a card the source has no rarity for, **When** the import runs, **Then** the card is stored with an empty rarity.
4. **Given** the run finishes, **When** the owner reads the output, **Then** it shows counts of sets, cards and variants added, updated and skipped.

---

### User Story 2 - Each finish is a separate variant (Priority: P1)

Each card has one variant record per finish (Normal, Holofoil, Reverse Holofoil and others), so later stories can price, hold and watch each finish separately.

**Why this priority**: Prices, holdings and watches attach to the variant (project rule), so the variants must exist from the start.

**Independent Test**: Import a card that comes in three finishes and check that three variant records exist for it, each carrying the source's identifiers.

**Acceptance Scenarios**:

1. **Given** a card with Normal, Holofoil and Reverse Holofoil finishes, **When** the import runs, **Then** three variant records exist for that card.
2. **Given** a card whose TCGplayer product ID is available only in one of the two places the source offers it, **When** the import runs, **Then** the variant still gets that ID.
3. **Given** a card with no TCGplayer product ID, **When** the import runs, **Then** its variants are stored with an empty product ID.

---

### User Story 3 - Re-run safely and pick up new sets (Priority: P1)

The owner can run the import again at any time. Nothing is duplicated, changed data is updated, and sets published since the last run are added.

**Why this priority**: New sets come out regularly and a failed run must be repeatable.

**Independent Test**: Run the import twice and compare row counts and content; then add a set to the source and run again.

**Acceptance Scenarios**:

1. **Given** a loaded catalog, **When** the import runs again with no source changes, **Then** no rows are added and no content changes.
2. **Given** a loaded catalog and a new set in the source, **When** the import runs, **Then** only the new set and its cards and variants are added.
3. **Given** a card whose rarity changed in the source, **When** the import runs, **Then** the stored card shows the new rarity.
4. **Given** a run that stopped halfway, **When** the import runs again, **Then** it completes the catalog with no duplicates.

---

### Edge Cases

- The source is unreachable or returns an error mid-run: the run reports the failure, ends with a failure status, and leaves no half-written card (each card is stored whole or not at all). A single failing card is skipped and listed; the rest continue.
- Digital-only sets (Pokémon TCG Pocket) are skipped.
- Sealed products are not imported (they come from a different source later, per D18).
- Only English cards are imported.
- Sets with weak identifier coverage (for example promo sets) import with whatever identifiers exist.
- The set's TCGplayer group ID is not available from this source and stays empty.
- Two cards in one set share a number: they stay separate cards.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The owner MUST be able to start the import with a single script command.
- **FR-002**: The import MUST store every physical Pokémon set from the source with its source code, name and release date.
- **FR-003**: The import MUST store every card of those sets with name, number, rarity and image address.
- **FR-004**: The import MUST store one variant per finish of each card, with the source card ID and, where available, the TCGplayer product ID.
- **FR-005**: The import MUST read the TCGplayer product ID from both places the source provides it.
- **FR-006**: The import MUST be idempotent: running it again on unchanged source data adds no rows and changes no content.
- **FR-007**: The import MUST add sets and cards new in the source on a later run and update stored values that changed.
- **FR-008**: The import MUST store image addresses only and MUST NOT download image files.
- **FR-009**: A card without an image, rarity or product ID MUST be stored with those values empty; the import MUST NOT fail on them. Showing a placeholder image is the job of the screens (C-02 to C-04).
- **FR-015**: A card for which the source lists no finishes MUST get one variant with finish "Normal".
- **FR-016**: A failure on one card MUST NOT stop the run; the run continues, reports the failed cards, and ends with a failure status.
- **FR-010**: Each card MUST be written whole or not at all.
- **FR-011**: The import MUST print a summary of counts and end with a failure status when it could not finish.
- **FR-012**: The import MUST skip digital-only sets, import English cards only, and import no sealed products.
- **FR-013**: The import MUST call the source politely, paced and identifying itself, from a server-side script and never from the browser.
- **FR-014**: The import MUST write to the database with the server-only privilege; no collector or visitor can change catalog data.

### Key Entities

- **Set**: a Pokémon release, with source code, name and release date.
- **Card (product)**: one card in a set, with name, number, rarity and image.
- **Variant**: one finish of a card, with the source card ID and TCGplayer product ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After one run, 100% of physical sets the source lists are in the catalog.
- **SC-002**: A second run with unchanged source data adds 0 rows and changes 0 values.
- **SC-003**: A set added to the source appears after the next run with all its cards, with no other rows changed.
- **SC-004**: Every stored card has set and number; the run summary lists how many lack an image, rarity or product ID.
- **SC-005**: After an interrupted run followed by a complete run, the catalog equals one produced by a single uninterrupted run.

## Assumptions

- The catalog source is TCGdex, free and without a key (D18).
- The schema from SCRUM-14 already holds the data; no new tables are needed.
- Loading the hosted database is a manual step by the owner after the work is merged.
- Image rights were not checked in D18; stored addresses point to the source's own images.
- Out of scope: prices (P-01), search (C-02), pages (C-03, C-04).
