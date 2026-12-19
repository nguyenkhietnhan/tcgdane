# Feature Specification: Dashboard value chart

**Feature Branch**: `tickets/SCRUM-37`

**Created**: 2026-12-19

**Status**: Draft

**Input**: SCRUM-37 (D-01): "As a user, I want to see value over time. Total value and gain/loss at the top. Chart ranges 1D, 7D, 1M, 3M, 6M using current holdings against price snapshots. Empty dashboard prompts to search and add a first card. Not-enough-history state exists." Readiness report: `planning/tickets/SCRUM-37.md`; its section 9 answers are requirements.

The dashboard is the top of the signed-in Portfolio page (`/portfolio`), above the list of portfolios. It covers all of the collector's portfolios together.

## Clarifications

### Session 2026-12-19

- Q: How does the empty dashboard lead to search? → A: Its text tells the collector to search with the box at the top of the page, and it has a link to Sets. It does not move focus or open the search box itself.
- Q: Is the chosen range remembered? → A: No. Every visit starts at 1M.
- Q: What does the dashboard show when VND has no exchange rate? → A: One message that values are unavailable, in place of total, gain/loss and chart.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Worth and profit of the whole collection (Priority: P1)

A signed-in collector opens Portfolio and sees at the top what all their cards are worth and how much they gained or lost against what they paid.

**Why this priority**: it is the first thing the ticket asks for.

**Independent Test**: hold priced cards with costs in two portfolios and compare the dashboard with the sums.

**Acceptance Scenarios**:

1. **Given** holdings in two portfolios worth $20.00 and $5.00, **When** the collector opens Portfolio in USD, **Then** the total value is $25.00.
2. **Given** holdings with costs, **When** viewed, **Then** gain/loss shows amount and percent as value minus cost, signed `+` or `-`.
3. **Given** some holdings without a cost or without a value, **When** viewed, **Then** gain/loss covers only those with both and says how many of how many.
4. **Given** no holding has both, **When** viewed, **Then** no gain/loss is shown.
5. **Given** the VND currency, **When** viewed, **Then** amounts are in dong, rounded to the nearest 1,000.

---

### User Story 2 - Value over time (Priority: P1)

Below the totals a line chart shows what the cards owned now were worth on each day of a chosen range.

**Why this priority**: it is the story itself ("see value over time").

**Independent Test**: hold a card with a saved price history and pick each range.

**Acceptance Scenarios**:

1. **Given** enough history, **When** the collector opens Portfolio, **Then** the chart shows the 1M range and offers 1D, 7D, 1M, 3M and 6M.
2. **Given** 2 copies of a card priced $10.00 eight days before the last checked date and $12.00 on it, **When** 7D is picked, **Then** the chart runs from $20.00 to $24.00.
3. **Given** any range with a chart, **When** viewed, **Then** its last value equals the total at the top, and a text summary gives first, last, lowest and highest values.
4. **Given** a holding with a manual price, **When** viewed, **Then** every day of the chart counts it at that price.
5. **Given** a day on which prices were not checked, **When** the range includes it, **Then** the line breaks there and the summary says how many days were not checked.

---

### User Story 3 - Empty and short-history states (Priority: P1)

A new collector is told how to start; a range that history cannot fill says so.

**Why this priority**: the ticket requires both states.

**Independent Test**: open Portfolio with no holdings, then with a card whose history is two days old.

**Acceptance Scenarios**:

1. **Given** no holdings in any portfolio, **When** viewed, **Then** a prompt to search for and add a first card (search box at the top of the page, with a link to Sets) is shown in place of totals and chart, and the portfolio list stays.
2. **Given** a market-priced holding whose first saved price is later than the range's first day, **When** that range is picked, **Then** the chart area says "not enough history", and the totals still show.
3. **Given** holdings of which none has a market or manual price, **When** viewed, **Then** the chart area says "not enough history".

### Edge Cases

- A holding with neither a market price nor a manual price counts as zero on every day and does not by itself cause "not enough history".
- A holding with a manual price needs no price history.
- VND with no exchange rate: one message that values are unavailable replaces total, gain/loss and chart.
- Cost basis of zero: gain amount without percent.
- Variants last checked on different dates: the chart ends on the newest of those dates; a variant checked earlier keeps its last price. With no market-priced holding, it ends today (UTC).
- The purchase date does not limit the chart: a card bought yesterday counts over the whole range.
- A portfolio that is created, renamed or deleted, or whose holdings change, is reflected the next time the page is shown.
- Signed out: the existing sign-in prompt. A failed read: the error page, never a partial total.
- Very many holdings: every one is counted; none is silently left out.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Portfolio page MUST show, above the portfolio list, the total value of all the collector's holdings, using the same value rules as a portfolio page (market price of the most recently checked source times quantity; a manual price replaces it; no price counts as zero).
- **FR-002**: It MUST show gain/loss (value minus cost basis, amount and percent) over the holdings that have both a cost and a value, say how many those are when not all, show no percent on a zero basis, and show nothing when none qualifies.
- **FR-003**: It MUST show a chart of the value of the holdings owned now, at current quantities, one value per day, for ranges 1D, 7D, 1M, 3M and 6M (1, 7, 30, 90 and 180 days back, both ends included), 1M selected at first.
- **FR-004**: Each day MUST use, per variant, the last price on or before that day from the most recently checked source; a manual price counts as its saved amount on every day.
- **FR-005**: A range MUST say "not enough history" when a market-priced holding without a manual price has no saved price on or before the range's first day, or when no holding has any price.
- **FR-006**: The line MUST break on days not checked for at least one market-priced holding, and the text summary MUST state how many; the range's last day is always drawn.
- **FR-007**: The chart MUST have a text summary (first and last value, lowest, highest) and a labelled group of range options usable by keyboard.
- **FR-008**: With no holdings in any portfolio, the dashboard MUST prompt the collector to search and add a first card, with a link to Sets, and offer no scanner.
- **FR-009**: Amounts MUST follow the chosen currency: in VND, market values at today's rate on every day, saved dong for manual prices and costs, rounded to the nearest 1,000 only for display; with no rate, no amounts.
- **FR-010**: Only a signed-in collector's own holdings MUST be read and shown.

### Key Entities

- **Holding**: a collector's copies of one variant: quantity, optional cost per unit, optional manual price.
- **Price history**: the market price of a variant by date and source, and when it was checked.
- **Value series**: one total per day for the holdings owned now. Computed, not stored.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A collector reads total value and gain/loss without any click after opening Portfolio.
- **SC-002**: The last point of every chart equals the total shown above it.
- **SC-003**: Switching range changes the chart at once, without reloading the page.
- **SC-004**: A collector with no holdings reaches a way to find their first card in one step.

## Assumptions

- The portfolio detail page is unchanged; per-portfolio charts, most valuable and trending items are not part of this story.
- There is no analytics tool, so `chart_range_selected` is not sent.
- While saved price history is short, the longer ranges will often say "not enough history".
- The 1,000-item load time is measured in SCRUM-44.
