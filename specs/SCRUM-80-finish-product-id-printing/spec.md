# Feature Specification: Product ID of the plain printing only

**Feature Branch**: `tickets/SCRUM-80`

**Created**: 2026-12-17

**Status**: Draft

**Input**: Jira SCRUM-80, "[Catalog import] A finish can take the product ID of a shadowless or stamped printing"; analysis in `planning/tickets/SCRUM-80.md`.

## Clarifications

### Session 2026-12-17

- Q: Which entries count as a finish's own when deciding whether it may take another finish's product ID? → A: Only its entries that name a product, as before this change. A finish with none of those takes the ID the plain entries agree on; a finish with some, all of them other printings, takes none.

## User Scenarios & Testing *(mandatory)*

The "user" who benefits is a collector, who must not see another printing's price. The person who runs the import is the owner.

A **plain printing** is the unstamped, unlimited, standard-size printing of a card. A shadowless, stamped, jumbo or otherwise marked printing is **another printing**, sold as a different product.

### User Story 1 - A finish is matched to the plain printing or to nothing (Priority: P1)

When the catalog is imported, each Normal, Holofoil and Reverse Holofoil variant gets the TCGplayer product ID of the plain printing. When the source does not say clearly which product that is, the variant gets no ID, so it gets no price rather than a wrong one.

**Why this priority**: A wrong ID shows a collector the price of a different product.

**Independent Test**: Import cards from a stand-in catalog source and read the stored product IDs.

**Acceptance Scenarios**:

1. **Given** a card whose source lists a finish as a stamped printing first and the plain printing second, **When** it is imported, **Then** the variant gets the plain printing's product ID.
2. **Given** a card whose only entries for a finish are other printings and whose source prices name no product for that finish, **When** it is imported, **Then** the variant gets no product ID.
3. **Given** a finish with two plain entries that name different products and no source price for it, **When** it is imported, **Then** the variant gets no product ID.
4. **Given** an old set whose source prices name the finish "unlimited" or "unlimited holofoil", **When** the card is imported, **Then** the Normal or Holofoil variant gets that product ID, even if a stamped entry names the same product.
5. **Given** a 1st Edition or W Promo variant, **When** it is imported, **Then** its product ID is chosen as before this change.

### User Story 2 - A wrong ID already stored is removed by importing again (Priority: P2)

The owner imports the loaded sets again and the variants that were given another printing's product ID lose it, so the daily price job no longer prices them.

**Why this priority**: Sets may already be loaded with wrong IDs, and they must be corrected before the first real price run.

**Independent Test**: Store a variant with another printing's product ID, import its card again and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant stored with another printing's product ID and a source that now yields no ID for it, **When** its card is imported again, **Then** the stored ID is removed.
2. **Given** a variant stored with another printing's product ID and a source that names the right one, **When** its card is imported again, **Then** the right ID replaces it.
3. **Given** a variant stored with a product ID that is not another printing's, and a source that yields no ID for it, **When** its card is imported again, **Then** the stored ID is kept.
4. **Given** the card was imported after this change, **When** it is imported again with the same source data, **Then** nothing changes.

### Edge Cases

* A foil pattern does not make an entry another printing (some sets use `cosmos` for the ordinary Holofoil), except the ball patterns (Poké, Master, Dusk, Friend, Love, Quick), the energy pattern and the Team Rocket pattern, which are sold as their own products.
* A finish with no entry of its own that names a product takes a product ID only when the plain entries of the card agree on exactly one, as before.
* A finish whose own entries are all other printings never borrows another finish's ID.
* A product ID that is also named by any plain entry of the card, or chosen for the variant, is never removed as another printing's.
* A card with no detailed entries is mapped as before.
* Prices already saved under a wrong ID are not removed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: For Normal, Holofoil and Reverse Holofoil, the import MUST take a product ID from the source's detailed entries only from plain printings. A plain entry has no stamp, no print subtype other than "unlimited", no size other than "standard", and no ball, energy or Team Rocket pattern foil.
- **FR-002**: The import MUST leave the product ID empty when the finish has entries of its own that name a product but none of them is plain, or when its plain entries name different products.
- **FR-003**: A finish with no entry of its own that names a product MUST get an ID only when all plain entries that name one agree on it.
- **FR-004**: The import MUST read the source's price product ID under the old-set names too: "normal" then "unlimited" for Normal, "holofoil" then "unlimited holofoil" for Holofoil. An ID found this way takes precedence over the detailed entries.
- **FR-005**: 1st Edition and W Promo MUST be mapped as before.
- **FR-006**: Importing a card again MUST remove a stored product ID when it belongs to another printing of that card; any other stored ID MUST still be kept when the run finds none. A product named by an entry whose only mark is the 1st Edition stamp is not another printing's, because old sets sell both under one product.
- **FR-007**: Importing the same data twice MUST change nothing the second time.
- **FR-008**: The owner MUST be told the steps to correct the hosted catalog before the first real price run: apply the database change, then import every loaded set again.

### Key Entities

- **Variant**: a card in one finish; holds at most one TCGplayer product ID.
- **Printing entry**: one of the source's detailed entries for a card: finish type, print subtype, stamps, size, foil pattern and product ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After importing, no Normal, Holofoil or Reverse Holofoil variant in the sets checked (Base Set to Neo, Gym, EX Ruby & Sapphire) holds a product ID that only another printing carries.
- **SC-002**: No variant in those sets that held the plain printing's ID before the change loses it.
- **SC-003**: The four known wrong IDs in EX Ruby & Sapphire (cards 5, 13, 93 and 94) are gone after that set is imported again.

## Assumptions

- The catalog source stays TCGdex and the price source TCGplayer data (PRD D18); matching a price to a variant by finish name does not change.
- Printing markers not seen in the checked sets count as another printing when they are a stamp, subtype or size, so the rule fails towards no price.
- Cards are not split into one variant per printing; shadowless and stamped printings are still not modelled.
- Correcting the hosted catalog is the owner's manual step (owner answer in the analysis): the code is merged into `dev` first and the ticket stays In Testing until the re-import has run.
