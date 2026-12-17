# Feature Specification: Price and change in search rows

**Feature Branch**: `tickets/SCRUM-29`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "SCRUM-29 (P-05). As a user, I want to see price and movement in results. Each row shows current price and change in amount and percent (green up, red down). Rows without data show a dash. Agreed requirements: section 9 of `planning/tickets/SCRUM-29.md`."

## Clarifications

### Session 2026-12-17

- Q: Over which period is the change measured? → A: One day, ending on the variant's last checked date (the chart's 1D range).
- Q: Which variant does a row show when a card has several? → A: The first priced one: English first; Normal, Holofoil, Reverse Holofoil, then by name; ungraded before graded.
- Q: Do rows carry a "Stale" badge? → A: No.
- Q: How does a row's money read? → A: Price as on the card page; change as a signed amount with the percent in brackets, two decimals, for example "+$2.50 (+25.00%)".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See price and movement in search results (Priority: P1)

A user searches for a card and sees, on each result row, the current market price and how much it moved over one day, without opening the card.

**Why this priority**: This is the ticket.

**Independent Test**: Search for cards with known price history and compare each row with that history.

**Acceptance Scenarios**:

1. **Given** a card whose price was $10.00 one day before its last checked date and is $12.50 on it, **When** the user searches for it, **Then** the row shows the finish, $12.50, and the change +$2.50 (+25.00%) in green with an up mark.
2. **Given** a card whose price fell from $10.00 to $7.50, **When** the user searches, **Then** the row shows $7.50 and −$2.50 (−25.00%) in red with a down mark.
3. **Given** a card whose price did not change in that day, **When** the user searches, **Then** the row shows the price and $0.00 (0.00%) in a neutral colour with no up or down mark.
4. **Given** a card with no price data, **When** the user searches, **Then** the row shows a dash for the price and a dash for the change, and no finish.
5. **Given** a card with several priced finishes, **When** the user searches, **Then** the row shows one of them by the order in FR-002 and names it.

### User Story 2 - Read the prices in the chosen currency (Priority: P2)

A user who chose VND sees row prices and changes in Vietnamese dong.

**Why this priority**: Currency choice already applies to the card page; rows must agree with it.

**Independent Test**: Choose VND, search, and compare the rows with the card page.

**Acceptance Scenarios**:

1. **Given** VND is selected and a rate is stored, **When** the user searches, **Then** price and change amount show in VND rounded to the nearest 1,000, the percent is the same as in USD, and the panel says "Prices are US market values converted to Vietnamese dong."
2. **Given** VND is selected and no rate is stored, **When** the user searches, **Then** the rows show dashes for price and change and no dollar amount.
3. **Given** the user switches currency after a search, **When** they search again, **Then** the rows use the new currency.

### Edge Cases

- A card with a price but less than one day of history shows the price and a dash for the change.
- A previous price of 0 shows the change amount and a dash for the percent.
- A card with no variants, or with variants that have no price, shows dashes and no finish.
- A stale price is shown like any other; rows carry no "Stale" badge (the card page shows it).
- If prices or the rate cannot be read, the search results still show, with dashes, and the error is reported without the search text.
- A visitor who is not signed in sees the same prices.
- On a narrow screen the card name, set and price stay readable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each search result row MUST show the card's current market price and the change in amount and percent, next to the image, name, set, number and rarity it shows today.
- **FR-002**: A row stands for one variant of the card: the first one that has a price, English before other languages, then finish in the order Normal, Holofoil, Reverse Holofoil, then others by name, then ungraded before graded. The row MUST name that finish.
- **FR-003**: The current price MUST be the one the card page shows for that variant (same source, never mixed).
- **FR-004**: The change MUST be the current price minus the price that applied one day before the variant's last checked date, from the same source, the same period as the chart's 1D range. The percent is that amount divided by the earlier price.
- **FR-005**: An increase MUST be green with an up mark and a plus sign, a decrease red with a down mark and a minus sign, and no change neutral. Direction MUST NOT be given by colour alone.
- **FR-006**: Missing data MUST show a dash: price and change when there is no price; change when there is less than one day of history; percent when the earlier price is 0.
- **FR-007**: Amounts MUST use the selected currency. VND uses today's rate, is rounded to the nearest 1,000 for display, and is converted from the USD price and USD change. Percent and colour follow the USD values.
- **FR-008**: With VND selected the search panel MUST show the converted-values note; with no rate it MUST NOT show USD or VND figures.
- **FR-009**: A failure to read prices or the rate MUST NOT fail the search.

### Key Entities

- **Variant price**: the market price history of one card variant from one source, with the date it was last checked.
- **FX rate**: how many VND one USD is worth on a date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every result row shows either a price or a dash; none is blank.
- **SC-002**: A row's price matches the card page's price for the same variant in 100% of checked cases.
- **SC-003**: Search with prices still answers in under 500 ms at p95 on the measured database.

## Assumptions

- "Search rows" are the rows of the search panel under the top bar's search box (C-02). The set page's card grid and the Explore page are out of scope.
- Quantity owned and the add button belong to H-04 (SCRUM-33).
- Daily prices and exchange rates already exist (P-01 to P-03). The product has no analytics tool yet, so no event is added.
