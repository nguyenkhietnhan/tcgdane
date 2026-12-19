# Feature Specification: Portfolio value and gain/loss

**Feature Branch**: `tickets/SCRUM-34`

**Created**: 2026-12-19

**Status**: Draft

**Input**: SCRUM-34 (H-05): "As an investor, I want to see worth and profit. Line value = unit price x quantity. Portfolio value = sum. Gain/loss = value minus cost basis, in amount and percent, shown only where cost exists." Readiness report: `planning/tickets/SCRUM-34.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - What each holding is worth and earned (Priority: P1)

A signed-in collector opens one of their portfolios and sees, on each holding, its value and, when a cost was recorded, its gain or loss in money and percent.

**Why this priority**: it is the point of tracking what was paid.

**Independent Test**: hold a priced card with a cost and read its value and gain/loss.

**Acceptance Scenarios**:

1. **Given** 2 copies with a market price of $12.34 and a cost of $10.00 each, **When** the collector opens the portfolio in USD, **Then** the holding shows value $24.68 and gain/loss +$4.68 (+23.40%).
2. **Given** a holding whose cost is higher than its price, **When** viewed, **Then** the gain/loss is shown with a minus sign on amount and percent.
3. **Given** a holding with a price and no cost, **When** viewed, **Then** its value is shown and no gain/loss.
4. **Given** a holding with no market price, **When** viewed, **Then** its value is a dash and no gain/loss is shown, even with a cost.
5. **Given** a holding with a cost of 0 and a price, **When** viewed, **Then** the gain amount is shown and no percent.
6. **Given** a value equal to the cost basis, **When** viewed, **Then** a zero amount and 0.00% are shown without a sign.

---

### User Story 2 - What the portfolio is worth and earned (Priority: P1)

At the top of the portfolio the collector sees the total value and the total gain or loss.

**Why this priority**: the ticket asks for the portfolio as a whole.

**Independent Test**: hold two priced cards with costs and compare the totals with the sums.

**Acceptance Scenarios**:

1. **Given** several priced holdings, **When** viewed, **Then** the total value is the sum of their values.
2. **Given** holdings that all have a cost and a price, **When** viewed, **Then** the portfolio gain/loss is the total value minus the total cost basis, and the percent is that over the cost basis.
3. **Given** some holdings without a cost or without a price, **When** viewed, **Then** the gain/loss covers only the holdings with both, and the page says how many of how many are included.
4. **Given** no holding with both a cost and a price, **When** viewed, **Then** no portfolio gain/loss is shown.
5. **Given** a holding is edited or removed, **When** the page updates, **Then** values, totals and gain/loss reflect the change.

---

### User Story 3 - The same in Vietnamese dong (Priority: P2)

With VND selected, values and gain/loss are shown in dong.

**Why this priority**: required for Vietnamese collectors; the currency selector already exists.

**Independent Test**: select VND with a stored rate and check the amounts.

**Acceptance Scenarios**:

1. **Given** VND selected and a usable rate, **When** viewed, **Then** values use today's rate, cost basis is the saved VND cost, and amounts are rounded to the nearest 1,000.
2. **Given** VND selected and no usable rate, **When** viewed, **Then** no value, total or gain/loss is shown, the "total is unavailable" message appears, and saved costs still show.

### Edge Cases

- A loss that rounds to 0 dong is shown as zero without a sign.
- The percent is taken from unrounded amounts, so it can be non-zero while the rounded dong amount is 0.
- The same portfolio can show a gain in one currency and a loss in the other, because the cost was converted at the purchase date's rate and the value at today's.
- Many small prices add up exactly (no drift).
- Large quantities and amounts (100,000 copies) display in full.
- An empty portfolio shows the empty message and no totals.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each holding on a portfolio's page MUST show its value: the variant's latest market price times quantity. Without a price it MUST show a dash.
- **FR-002**: The portfolio total value MUST be the sum of the holding values, with unpriced holdings counted as zero.
- **FR-003**: A holding with both a cost and a price MUST show gain/loss = value minus (cost per unit times quantity), and percent = gain/loss divided by that cost basis.
- **FR-004**: A holding without a cost, or without a price, MUST show no gain/loss.
- **FR-005**: The portfolio gain/loss and percent MUST cover exactly the holdings that have both a cost and a price. When that is not all holdings, the page MUST say how many are included. When it is none, no portfolio gain/loss is shown.
- **FR-006**: When the cost basis is zero, the amount MUST be shown without a percent.
- **FR-007**: The cost basis MUST use the saved cost in the shown currency and MUST NOT be converted again. In VND, values use today's rate (that day's, else the nearest earlier, else the nearest later).
- **FR-008**: Without a usable rate in VND, no value or gain/loss MUST be shown.
- **FR-009**: Amounts MUST be computed exactly and rounded only for display: VND to the nearest 1,000, halves away from zero; percent with 2 decimals.
- **FR-010**: Gain and loss MUST be told apart by a sign ("+" or "−"), not by colour alone; zero has no sign.
- **FR-011**: Only the owner MUST see a portfolio's values, as with its holdings today.
- **FR-012**: The portfolio list page MUST NOT change.
- **FR-013**: The wording MUST be, with amounts in the shown currency: on a holding "Value: $24.68" (or "Value: —") and "Gain/loss: +$4.68 (+23.40%)"; at the top "Total value: $24.68", "Total gain/loss: +$4.68 (+23.40%)" and, when not all holdings are included, "Gain/loss covers 1 of 2 holdings. The others have no cost or no price." A loss uses "−" (for example "−$2.00 (−20.00%)"). The amount's sign follows the displayed (rounded) amount and the percent's sign follows the displayed percent.

### Key Entities

- **Holding**: a variant in a portfolio with quantity and optional cost per unit saved in USD and VND.
- **Market price**: the variant's latest price in USD.
- **Exchange rate**: VND per USD for a day.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A collector reads the portfolio's worth and profit on opening it, with no further action.
- **SC-002**: In every case tested, total value equals the sum of the holding values, and total gain/loss equals the sum of the included holdings' gain/loss in USD (in VND, equal before rounding).
- **SC-003**: No gain or loss is ever shown for a holding without a recorded cost.

## Assumptions

- The page from H-02 (`/portfolio/[id]`) is the portfolio view. Dashboard totals are D-01; the missing-price flag and banner are H-06; the price override is H-07; filters are H-08.
- The existing note for holdings without a price stays.
- No analytics event is listed for viewing a portfolio (PRD section 13).
