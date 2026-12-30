# Feature Specification: Rebuild one variant's price history after its product ID is corrected

**Feature Branch**: `tickets/SCRUM-148`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "SCRUM-148: Rebuild backfilled price history when a variant's TCGplayer product ID is corrected". Analysis: `planning/tickets/SCRUM-148.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Rebuild a corrected variant (Priority: P1)

The owner has corrected a variant's TCGplayer product ID. They run one command naming that variant, and its price history afterwards holds only the corrected product's prices, so collectors see a correct chart and price.

**Why this priority**: It is the whole feature.

**Independent Test**: Give a variant history from a wrong product, correct the ID, run the command, and compare its history with the corrected product's daily archive prices.

**Acceptance Scenarios**:

1. **Given** a variant whose history holds another product's prices and whose product ID is now correct, **When** the owner rebuilds it, **Then** its history holds only the corrected product's prices, one entry for each day the price changed.
2. **Given** other variants with history, **When** one variant is rebuilt, **Then** their history is unchanged.
3. **Given** a day that cannot be downloaded or read, **When** the owner rebuilds, **Then** nothing changes and the command reports the failure.
4. **Given** a corrected product with no price on any day, **When** the owner rebuilds, **Then** the variant is left with no history from that source, and the command says so.

### Edge Cases

- A variant id that does not exist, or that the price job does not price: error, nothing changes, nothing downloaded.
- A variant with no product ID: error, nothing changes.
- A day the source has no archive for is skipped, not a failure; no archive at all is a failure.
- A value that is not a variant id, or combining the option with the end-date option, is a usage error.
- A price saved after the last archived day is removed; the next daily run saves the current price again.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The owner MUST be able to rebuild one named variant's price history with `npm run backfill:prices -- --variant=<variant id>`.
- **FR-002**: The rebuild MUST replace all of that variant's points from the archive source (`tcgcsv`) with the corrected product's prices, chosen and rounded as the backfill does, with a point only where the price differs from the previous priced day.
- **FR-003**: Removal and writing MUST happen together: either the whole new history is saved or the old one stays.
- **FR-004**: Points of other variants and other sources MUST NOT change.
- **FR-005**: The variant's last-checked day MUST become the last day with a price; with no price on any day, its points and last-checked day are removed.
- **FR-006**: The rebuild MUST NOT add or remove recorded price-run days.
- **FR-007**: Any day that fails to download or read, or no archive at all, MUST leave the data unchanged and end with a non-zero exit status.
- **FR-008**: An unknown variant or a variant without a product ID MUST be refused before any download.
- **FR-009**: Only the data jobs MUST be able to remove and rewrite history; visitors and collectors cannot.
- **FR-010**: The documented manual cleanup MUST be replaced by the command.

### Key Entities

- **Price point**: a variant's price from one source on the day it changed.
- **Price check**: the last day a source gave a price for a variant.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a rebuild, every saved archive-source point of the variant matches the corrected product's archive price for that day.
- **SC-002**: No point of any other variant changes.
- **SC-003**: The owner fixes a corrected variant with one command and no hand-written database statement.

## Assumptions

- The owner corrects the product ID first; this feature does not correct IDs.
- The archives already downloaded are reused; days not held are downloaded as the backfill does.
- Running it against the host database is the owner's action.
