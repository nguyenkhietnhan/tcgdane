# Feature Specification: Look up a set by game as well as code

**Feature Branch**: `tickets/SCRUM-52`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-52: [Set page] Look up a set by game as well as code. A set code is unique only within a game, but the set page, the set lookup and the card list of a set use the code alone. Name the game in the address and filter by game everywhere a set is looked up."

## Clarifications

### Session 2026-12-14

- Q: How does the address name the game? → A: As a game segment before the set code, using the game's short name (slug): `/sets/<game>/<code>`, for example `/sets/pokemon/sv1` (analysis section 9, auto-accepted).
- Q: What happens to the old address `/sets/<code>`? → A: It redirects to `/sets/pokemon/<code>`, since Pokémon is the only game at launch, so bookmarks keep working (auto-accepted).
- Q: Does acceptance criterion 2 allow changing existing tests? → A: Yes, addresses in them are updated; coverage is not reduced and no test is skipped or loosened.
- Q: Is the old-address redirect permanent or temporary? → A: Temporary, because the default game may change once a second game exists (FR-005).
- Q: Is the game name in the address case-sensitive? → A: Yes; it is the stored lowercase short name, and any other spelling shows the not-found page (FR-004).
- Q: Do search results need the game? → A: Only if they link to a set; the analysis found no set link in search, to be re-checked during the work.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Same set code in two games opens the right set (Priority: P1)

When a second game is added, two sets in different games may share a code. A collector who opens a set from the list, a card page or an address must always see that game's set and its cards, never a mix or the wrong set.

**Why this priority**: This is the whole point of the ticket; the data model is meant to stay game-agnostic.

**Independent Test**: With two games each holding a set with the same code and different cards, open each set's address and check which cards show.

**Acceptance Scenarios**:

1. **Given** game A and game B each have a set with code "x1" and different cards, **When** a visitor opens game A's set address, **Then** only game A's set name and cards are shown.
2. **Given** the same data, **When** a visitor opens game B's set address, **Then** only game B's set name and cards are shown.
3. **Given** the sets list, **When** a visitor opens a set from it, **Then** the link leads to that set's own game and code.
4. **Given** a card page, **When** a visitor follows its set link, **Then** the set of the card's own game opens.
5. **Given** a set with several pages of cards, **When** a visitor moves between pages, **Then** the game stays in the address.

---

### User Story 2 - Old addresses and wrong addresses keep working (Priority: P2)

A visitor with a bookmark to the old address, or a mistyped address, still gets a sensible result.

**Why this priority**: Existing links must not break, and unknown values must not show another set.

**Independent Test**: Open `/sets/<code>` for a Pokémon set, a code in an unknown game, and an unknown code in a known game.

**Acceptance Scenarios**:

1. **Given** a Pokémon set with code "sv1", **When** a visitor opens the old address `/sets/sv1`, **Then** they are taken to `/sets/pokemon/sv1`.
2. **Given** no game with the name in the address, **When** a visitor opens it, **Then** the not-found page is shown.
3. **Given** a known game but no set with that code in it, even if another game has that code, **When** a visitor opens it, **Then** the not-found page is shown.

### Edge Cases

- Same code in two games: each address shows only its own set.
- Unknown game or unknown code in a known game: not-found page.
- Codes or game names with special characters stay correctly encoded in links.
- Bad, past-the-end or repeated page numbers behave as before.
- Old address `/sets/<code>` redirects to the Pokémon address, with the page number kept.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A set's address MUST name its game and its code (`/sets/<game>/<code>`).
- **FR-002**: The list of cards of a set, and the lookup of a set, MUST use both game and code and never code alone.
- **FR-003**: Every link to a set (sets list, card page, page controls) MUST carry the set's game.
- **FR-004**: An unknown game, or a code that does not exist in that game, MUST show the not-found page.
- **FR-005**: The old address `/sets/<code>` MUST redirect (temporarily) to `/sets/pokemon/<code>`, keeping any page number.
- **FR-004a**: The game name in the address MUST match the stored lowercase short name exactly; other spellings show the not-found page.
- **FR-006**: The change to the database MUST be a new migration; the applied one MUST NOT be edited. New or recreated functions MUST keep the same access: readable by anyone.
- **FR-007**: A database test MUST cover two games with the same set code, each returning only its own cards.
- **FR-008**: The existing database tests and browser tests for set browsing MUST still pass with updated addresses, with no test removed, skipped or loosened.
- **FR-009**: Everything else on the set pages (ordering, 24 to a page, empty set, tab title, error handling) MUST behave as before.

### Key Entities

- **Game**: a trading card game with a unique short name (slug), such as "pokemon".
- **Set**: belongs to one game; its code is unique only within that game.
- **Card**: belongs to one set.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For two sets with the same code in different games, 100% of the cards shown on each set page belong to that page's set.
- **SC-002**: Every set link found in the sets list and on card pages opens the set it was built from.
- **SC-003**: Every old `/sets/<code>` bookmark for a Pokémon set still reaches that set.
- **SC-004**: All existing set-browsing tests pass after their addresses are updated, with the same number of test cases or more.

## Assumptions

- The sets browsing and card pages exist (SCRUM-23, SCRUM-24, Done); only Pokémon is imported today, so the change has no visible effect except the address shape.
- The game's short name (slug) is already unique per game in the data model.
- The old address redirects to Pokémon because it is the only game at launch (auto-accepted in `planning/tickets/SCRUM-52.md` section 9).
- A second game, the importer for it, and any game picker in the interface are out of scope.
- The hosted database receives the migration later, by the owner; this work does not apply it.
