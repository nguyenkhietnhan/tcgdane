# Feature Specification: Item price section and chart

**Feature Branch**: `tickets/SCRUM-28`

**Created**: 2026-12-17

**Status**: Draft

**Input**: SCRUM-28 (P-04). "As a user, I want price and history on the card page." Shows market price per variant and a chart with ranges 1D, 7D, 1M, 3M, 6M. A range with too little history shows "not enough history". Analysis: `planning/tickets/SCRUM-28.md`.

## Clarifications

### Session 2026-12-17

- Q: How does a priced variant's line read? → A: Variant, amount, then the date: "Normal · en: $12.34 · Last updated Dec 16, 2026", with the "Stale" badge after it when stale.
- Q: How are chart values read without a pointer? → A: The text under the chart states the variant, the first and last day shown with their prices, and the lowest and highest price of the range. There are no hover tooltips.
- Q: What shows for a variant that was checked but has no saved price? → A: The date line as before, without an amount; it is not offered in the chart.

## User Scenarios & Testing *(mandatory)*

The user is a collector, signed in or not, looking at a card. A variant "has a price" when at least one market price is saved for it.

### User Story 1 - See the market price of each variant (Priority: P1)

The card page's Prices section shows each variant's current market price in the chosen currency, next to how current it is.

**Why this priority**: The price is the main thing a collector looks for, and it is the first place the product shows one.

**Independent Test**: Open the page of a card whose variants have saved prices, once with USD and once with VND.

**Acceptance Scenarios**:

1. **Given** USD is chosen and a variant's latest saved price is 12.34 US dollars, checked today, **When** the card page is opened, **Then** its line reads "Normal · en: $12.34 · Last updated <that date>".
2. **Given** VND is chosen, a rate of 26,000 VND per dollar applies today and a variant's price is 12.34 US dollars, **When** the card page is opened, **Then** its line shows "321,000 ₫" and the converted-values note shows.
3. **Given** a card with several priced variants, **When** the card page is opened, **Then** each variant shows its own price.
4. **Given** a variant whose price is stale, **When** the card page is opened, **Then** the price still shows, with the "Stale" badge.
5. **Given** a variant that never got a price, **When** the card page is opened, **Then** its line shows "Insufficient data" and no amount.

---

### User Story 2 - See the price history as a chart (Priority: P2)

A chart shows how one variant's price moved over a chosen range: 1D, 7D, 1M, 3M or 6M.

**Why this priority**: History shows whether a price is high or low, but needs the current price first.

**Independent Test**: Open the page of a card with a variant that has more than six months of saved prices, and a second variant; switch ranges and variants.

**Acceptance Scenarios**:

1. **Given** a card with a priced variant whose history reaches back 30 days or more, **When** the card page is opened, **Then** a chart of that variant shows with the range 1M selected.
2. **Given** that chart, **When** the user picks another range, **Then** the chart shows that range and the picked range is marked as selected.
3. **Given** a card with two priced variants, **When** the user picks the other variant, **Then** the chart shows the other variant's history.
4. **Given** a price that did not change for several days, **When** the chart is shown, **Then** those days draw at the same level, with no gap.
5. **Given** VND is chosen, **When** the chart is shown, **Then** its values are in VND, converted at the same rate as the current price.

---

### User Story 3 - Know when there is not enough history (Priority: P3)

A range longer than the saved history says "not enough history" instead of drawing a chart.

**Why this priority**: History only started with the first daily price run, so long ranges are empty for months and must not look broken or complete.

**Independent Test**: Open the page of a card with a variant whose history is a few days old and pick each range.

**Acceptance Scenarios**:

1. **Given** a variant whose earliest saved price is 10 days before its last checked date, **When** the user picks 1D or 7D, **Then** a chart shows; **When** the user picks 1M, 3M or 6M, **Then** "not enough history" shows and no chart is drawn.
2. **Given** a variant with a price saved for one day only, **When** the card page is opened, **Then** every range shows "not enough history".
3. **Given** a variant whose earliest saved price is exactly 30 days before its last checked date, **When** the user picks 1M, **Then** a chart shows.

### Edge Cases

- A card with no priced variant, or with no variants, shows no chart and no range or variant control.
- A variant checked but with no saved price shows its date without an amount. A variant with no price check shows "Insufficient data" and no amount.
- Graded and non-English variants get no price from the daily job, so they are not offered in the chart.
- A variant whose price is stale has a chart that ends on its last checked date, not today.
- With VND chosen and no rate stored, or the rate cannot be read, no amounts and no chart show; a short message says VND prices are unavailable, and dates, badges and the rest of the page still show.
- If the card or its prices cannot be read, the page shows the existing error page; it never claims "Insufficient data" for a failed read.
- A variant with prices from more than one source uses only the source checked most recently.
- A day on which the daily job did not run looks like an unchanged price (known limit of the saved data).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Prices section MUST show, for every variant with a price, its current market price: the latest saved price of the source checked most recently for that variant.
- **FR-002**: Each variant's line MUST keep its last updated date, "Stale" badge and "Insufficient data" behaviour.
- **FR-003**: Amounts MUST be in the chosen currency. VND MUST be the US value converted at today's rate (if today has none, the nearest earlier date's, else the nearest later one), rounded to the nearest 1,000.
- **FR-004**: The section MUST show one price history chart for one variant at a time, with a choice of the variants that have a price, the first in the page's variant order selected.
- **FR-005**: The chart MUST offer the ranges 1D, 7D, 1M, 3M and 6M (1, 7, 30, 90 and 180 days), ending on the selected variant's last checked date, with 1M selected at first.
- **FR-006**: Each day's value in the chart MUST be the last saved price on or before that day.
- **FR-007**: A range MUST show "not enough history" and no chart when the variant's earliest saved price is later than the range's first day.
- **FR-008**: The chart MUST have a visible text summary (variant, first and last day with their prices, lowest and highest price), also read by screen readers, and the range and variant controls MUST work by keyboard and show which option is selected.
- **FR-009**: With VND chosen and no usable rate, the section MUST show no amounts and no chart, and say that VND prices are unavailable. A failed rate read MUST be reported to error monitoring.
- **FR-010**: Prices and the chart MUST be visible without signing in.

### Key Entities

- **Price point**: one variant's market price in US dollars from one source, valid from its date until the next one.
- **Price check**: the latest source data date on which a source gave a price for a variant.
- **Exchange rate**: VND for one US dollar on a date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the variants with a saved price show an amount in USD, and in VND whenever a rate is stored.
- **SC-002**: A collector can see any range of any priced variant's history in at most two selections.
- **SC-003**: No chart is ever drawn for a range that begins before the variant's first saved price.

## Assumptions

- Daily prices, price checks and exchange rates are already saved (P-01, P-03); this ticket changes no stored data.
- "Market price per variant" means the source's market price; graded prices are P-06.
- Price and change in search rows is P-05; portfolio value charts are D-01.
- The `chart_range_selected` analytics event is skipped because no analytics tool exists yet.
- English only (D13).
