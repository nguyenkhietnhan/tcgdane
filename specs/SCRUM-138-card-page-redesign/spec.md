# Feature Specification: Card page: printing tiles, price box and price chart

**Feature Branch**: `tickets/SCRUM-138` | **Created**: 2026-12-23 | **Ticket**: SCRUM-138

## User Scenarios & Testing

### User Story 1 (Priority: P1): read a card's price

As a collector, I want a card page with prices and history so that I can decide to add it.

**Acceptance Scenarios**:

1. **Given** a card with three printings, **When** the page opens, **Then** the image, title, set, number, rarity and one tile per printing (name, language, price) show, and the first priced printing is selected.
2. **Given** another tile is chosen, **Then** the price box and the chart show that printing.
3. **Given** a selected priced printing, **Then** the price box shows the price, the 24h change, the source, the last updated date, a "Stale" badge when older than 48 hours, and the add button.

### User Story 2 (Priority: P2): read the history

1. **Given** a priced printing, **When** the page opens, **Then** the chart shows 1M, and 1W, 3M and All can be chosen.
2. **Given** a range longer than the history, **Then** it says "not enough history"; All starts at the first saved price.
3. **Given** the pointer over the chart (or the arrow keys on it), **Then** the date and price of that day show.

### User Story 3 (Priority: P1): add the card

1. **Given** a signed-in collector, **When** the add button is pressed, **Then** the add form opens in a dialog with the selected printing preset.
2. **Given** a guest, **When** the add button is pressed, **Then** they are asked to sign in, and after signing in they are back on the same card.

### Edge Cases

- No image shows a placeholder. A card without variants has no tiles, price box button or chart.
- A printing without a price shows a dash and "Insufficient data"; it can still be added.
- VND without a usable rate shows no amounts and no chart, and says so.
- A day that was never checked breaks the line and is not quoted (SCRUM-86); hovering it says so.
- One saved point draws a dot.
- A signed-in collector without a portfolio is told to create one.

## Requirements

- **FR-001**: The page MUST stay public and show image, name, set link, number, rarity and every printing.
- **FR-002**: Each printing MUST be a selectable tile with finish (and grade), language and price; exactly one is selected.
- **FR-003**: The price box MUST show the selected printing's price, one-day change (same rule and format as card tiles), source name, last updated date and stale badge.
- **FR-004**: The add button MUST open the existing add form preset to the selected printing; a guest MUST be offered sign-in and account creation that return to this card.
- **FR-005**: The chart MUST offer 1W, 1M (default), 3M and All, with hover and keyboard values.
- **FR-006**: Amounts MUST follow the chosen currency at today's rate, with the converted-values note for VND.
- **FR-007**: The page MUST work at 360px width.

## Success Criteria

- **SC-001**: A visitor can tell a printing's current price and its direction without scrolling on a desktop screen.
- **SC-002**: Any day's price in the history can be read with at most one gesture after choosing the range.

## Assumptions

- Section 9 of `planning/tickets/SCRUM-138.md` is agreed. No alert or watch button. The dashboard chart is unchanged.

## Clarifications

### Session 2026-12-23

- Q: Which printing is selected first? → A: The first priced one in the page's order (finish, then language), else the first.
- Q: Where does the guest end up after signing in? → A: On the same card page; they press add again.
