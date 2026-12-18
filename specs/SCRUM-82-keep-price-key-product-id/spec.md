# Feature Specification: Keep a product ID that came from the source's prices

**Feature Branch**: `tickets/SCRUM-82`

**Created**: 2026-12-18

**Status**: Draft

**Input**: Jira SCRUM-82, "[Catalog import] Re-import can clear a correct product ID when pricing data is missing"; analysis in `planning/tickets/SCRUM-82.md`.

## User Scenarios & Testing *(mandatory)*

The "user" who benefits is a collector, whose card keeps getting prices. The person who runs the import is the owner.

A **price-named product ID** is a TCGplayer product ID that the catalog source names in its price data for that finish. **Another printing's ID** is one that only the source's shadowless, stamped or otherwise marked entries carry (SCRUM-80).

### User Story 1 - A price-named ID survives a run without prices (Priority: P1)

A card is imported while the source publishes its prices, and the variant gets the price-named ID. A later import runs while the source has no price for that finish. The variant keeps its ID, so the daily price job goes on pricing it.

**Why this priority**: Today the ID is removed and the variant stops getting prices.

**Independent Test**: Import a stand-in card with prices, import it again without them, and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant that took its ID from the source's prices, where only stamped or shadowless entries also name that ID, **When** its card is imported again and the source has no price data at all, **Then** the ID is kept.
2. **Given** the same variant, **When** its card is imported again and the source has prices for other finishes but not this one, **Then** the ID is kept.
3. **Given** the same variant, **When** its card is imported again with the same source data as the first time, **Then** nothing changes.
4. **Given** a variant stored before this change with an ID that the source's prices name, **When** its card is imported once with those prices and once without, **Then** the ID is kept.

### User Story 2 - Wrong IDs are still removed and corrected (Priority: P2)

The SCRUM-80 clearing of another printing's ID goes on working, and a newer correct ID still replaces an old one.

**Why this priority**: A wrong price is worse than none; this must not regress.

**Independent Test**: Store another printing's ID that the prices never named, import the card again and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant stored with another printing's ID that the source's prices never named for it, **When** its card is imported again and the source yields no ID for the finish, **Then** the ID is removed.
2. **Given** a variant with a price-named ID, **When** the source's prices later name a different ID, **Then** the new ID replaces it.
3. **Given** a variant with a price-named ID, **When** the source later has no price for the finish and its plain entries name a different ID, **Then** that ID replaces it and counts as not price-named.
4. **Given** the variant of scenario 3, **When** a later run finds no ID and the new ID is another printing's by then, **Then** it is removed.

### Edge Cases

* A variant that takes the same ID from a plain entry after it was price-named stays price-named.
* A variant with no stored ID gets nothing kept.
* A wrong ID that the source itself published in its prices is kept when that price disappears; a corrected price still replaces it.
* Rows stored before this change count as not price-named until an import sees their ID in the prices.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The catalog MUST remember, for each variant, whether its stored product ID was named by the source's prices.
- **FR-002**: An import that finds no product ID for a finish MUST keep a price-named ID, even if only other printings' entries also name it.
- **FR-003**: An import that finds no product ID MUST still remove a stored ID that is another printing's and is not price-named (SCRUM-80 FR-006), and MUST keep any other stored ID.
- **FR-004**: An import that takes the ID from the prices MUST mark the variant, even when the ID is unchanged. A different ID from the detailed entries MUST remove the mark. A run that finds no ID, or the same ID from the detailed entries, MUST leave the mark as it is.
- **FR-005**: Variants stored before this change MUST start unmarked; there is no backfill.
- **FR-006**: Importing the same data twice MUST change nothing the second time.
- **FR-007**: The owner MUST be told the steps for the hosted catalog before `dev` goes to `main`: apply the database change, then import every loaded set again.

### Key Entities

- **Variant**: a card in one finish; holds at most one TCGplayer product ID and whether that ID was named by the source's prices.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No variant loses a price-named product ID because a later import had no price data for it.
- **SC-002**: The four known wrong IDs in EX Ruby & Sapphire (cards 5, 13, 93 and 94) are still removed by importing that set.
- **SC-003**: A second import of unchanged source data reports no changed card.

## Assumptions

- The catalog source stays TCGdex and the price source TCGplayer data (PRD D18).
- How an ID is chosen (SCRUM-80 FR-001 to FR-005) does not change.
- Prices already saved are not touched; SCRUM-83 covers those of a cleared ID.
- Applying the database change to the hosted database is the owner's manual step. Until then imports behave as before and nothing breaks.
