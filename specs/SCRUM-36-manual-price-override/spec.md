# Feature Specification: Manual price override

**Feature Branch**: `tickets/SCRUM-36`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "SCRUM-36 H-07 Manual price override. As a user (and a Vietnam user for local prices), I want to set my own price per holding. An override replaces the market price for that holding only. It is marked in the UI and can be cleared. The override feeds the portfolio total." Agreed requirements: `planning/tickets/SCRUM-36.md`, section 9.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set my own price on a holding (Priority: P1)

A signed-in collector edits a holding on a portfolio page and types their own price per unit, in USD or VND. That holding's value, its gain/loss and the portfolio's total and gain/loss now use that price, and the holding is marked as manually priced.

**Why this priority**: It is the whole ticket and the only way to express Vietnam local prices (D15).

**Independent Test**: With a holding of known quantity, cost and market price, set a price and check the line value, gain/loss, total and mark.

**Acceptance Scenarios**:

1. **Given** a holding of 2 units with a market price of $12.34 and a cost of $10.00 each, **When** the collector sets a price of $15.00, **Then** its value is $30.00, its gain/loss is +$10.00 (+50.00%), the total includes $30.00, and the line shows "Manual price" with $15.00.
2. **Given** two holdings of the same card variant, **When** a price is set on one, **Then** the other still uses the market price.
3. **Given** a holding whose variant has no market price, **When** a price is set, **Then** it has a value, counts in the total and is no longer counted as having no price.
4. **Given** a price set in VND, **When** the collector views the page in VND, **Then** exactly the entered amount is used (shown rounded to 1,000 dong); in USD the amount converted on the day it was set is used.

### User Story 2 - Clear or change my price (Priority: P2)

The collector changes the price, or empties it to go back to the market price.

**Why this priority**: The acceptance criteria require that an override can be cleared.

**Independent Test**: On a holding with a manual price, empty the field and save; the market value and gain/loss return and the mark disappears.

**Acceptance Scenarios**:

1. **Given** a holding with a manual price, **When** the edit form is opened, **Then** the field shows the saved amount in the currency it was entered in.
2. **Given** a holding with a manual price, **When** the field is emptied and saved, **Then** the holding uses the market price again and is not marked.
3. **Given** a holding with a manual price, **When** only quantity, condition or cost is changed, **Then** the manual price keeps its saved amounts.

### Edge Cases

- A price of 0 is valid: the holding is worth 0 and is marked.
- Invalid text, commas, too many decimals or an amount over the limit is refused with a message on the price field; nothing is saved.
- With no exchange rate stored at all, a new or changed price is refused with a message about the price; clearing it, and saving other fields with it unchanged, still work.
- Viewing in VND with no rate for today shows no values or totals, as today.
- A holding changed elsewhere since the page was shown (including its manual price) is not saved or removed; the current values are shown.
- Adding the same card again creates a separate holding; an overridden holding is never merged into, and clearing a price does not merge holdings.
- Signed-out, unverified and other users cannot set or clear a price.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The edit form of a holding MUST offer an optional price per unit and a currency choice of USD or VND. With no override the field is empty and the currency is the one being shown; with one, both show what was entered.
- **FR-002**: Accepted values MUST be: USD 0 to 1,000,000 with at most 2 decimals; VND a whole number from 0 to 25,000,000,000; no commas. Errors MUST appear on the price field.
- **FR-003**: A saved price MUST be kept in both USD and VND with the entered currency, converted at the rate of the day it is set (that day's UTC date, else the nearest earlier date, else the nearest later one). It MUST be converted again only when the amount or currency changes.
- **FR-004**: Saving with the price field empty MUST remove the override.
- **FR-005**: While a holding has an override, its value MUST be the saved override amount in the shown currency times quantity, replacing the market price, for that holding only.
- **FR-006**: The portfolio total and gain/loss MUST use overridden values. Gain/loss MUST cover every holding that has a cost and either a market price or an override.
- **FR-007**: An overridden holding MUST NOT be counted as having no price.
- **FR-008**: The line of an overridden holding MUST show "Manual price" with the price per unit in the shown currency. Other holdings look as before.
- **FR-009**: A save or removal MUST be refused when the holding's override differs from what was shown.
- **FR-010**: Only the signed-in, verified owner of the holding MUST be able to set or clear its price.

### Key Entities

- **Holding**: a collector's quantity of one card variant in a portfolio; it may carry one manual price per unit, made of a USD amount, a VND amount and the entered currency.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A collector can set or clear a price in under 30 seconds from the portfolio page.
- **SC-002**: For every holding, value, gain/loss, total and portfolio gain/loss match hand calculation from the shown price, in both currencies.
- **SC-003**: 100% of overridden holdings are visibly marked; no other holding is.

## Assumptions

- The "Has Price Override" filter belongs to H-08 (SCRUM-38) and is out of scope.
- A price is not set while adding a card; it is set afterwards by editing.
- No analytics event is listed for this story.
- Only the portfolio page shows holding values today, so only it changes.
