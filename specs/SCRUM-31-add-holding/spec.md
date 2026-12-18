# Feature Specification: Add a holding

**Feature Branch**: `tickets/SCRUM-31`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "SCRUM-31 H-02 Add holding. As a user, I want to record what I own." Acceptance criteria and agreed defaults are in `planning/tickets/SCRUM-31.md` (section 9).

## Clarifications

### Session 2026-12-19

- Q: How is a converted amount rounded before it is saved? → A: To 2 decimals in both currencies; the entered amount is kept exactly. VND is rounded to 1,000 only when shown.
- Q: Where does the collector land after saving? → A: They stay on the card page, with a message and a link to the portfolio; the form keeps the chosen portfolio and variant, and quantity returns to 1.
- Q: In what order are holdings listed? → A: Newest purchase date first, then the most recently created.
- Q: Which variant is preselected? → A: The first in the order the card page lists them.
- Q: How is a repeated press of the save button handled? → A: The button is disabled while saving.

## User Scenarios & Testing *(mandatory)*

The user is a collector with a verified account. A "holding" is a number of copies of one variant, in one condition, got on one date at one cost, inside one portfolio. A "card page" is the public page of one card.

### User Story 1 - Record a card I own (Priority: P1)

On a card page the collector chooses a portfolio, variant, condition, quantity, purchase date and, if they like, what each copy cost, and saves.

**Why this priority**: Nothing else in the portfolio works until something can be put in it.

**Independent Test**: Sign in, open a card page, add 2 copies in condition NM, and see the confirmation and the holding in the portfolio.

**Acceptance Scenarios**:

1. **Given** a signed-in collector on a card page, **When** the page is ready, **Then** an "Add to portfolio" form offers their portfolios (the default one selected), the card's variants, the conditions NM, LP, MP, HP and DMG (NM selected), quantity 1, today's date, and an empty cost with the currency they are viewing in.
2. **Given** that form, **When** they save with quantity 2 and no cost, **Then** a message says how many were added to which portfolio, with a link to that portfolio, and the holding has quantity 2, today's date and no cost.
3. **Given** a variant that is graded, **When** it is chosen, **Then** no condition is asked and the holding is saved without one.
4. **Given** a signed-out visitor, **When** they open a card page, **Then** the card shows as before and, in place of the form, a sign-in prompt that brings them back to the card.
5. **Given** a signed-in collector whose email is not verified, **When** they save, **Then** nothing is saved and a message says the email must be verified first.
6. **Given** an invalid quantity, cost or date, **When** they save, **Then** nothing is saved, the wrong field has its own message and everything typed is kept.

### User Story 2 - Same thing again adds up, anything different stays apart (Priority: P1)

Adding copies that match an existing holding raises its quantity. Otherwise a separate holding is made, so each purchase keeps its own cost and date.

**Why this priority**: Wrong merging destroys what the collector paid, which gain and loss depend on.

**Independent Test**: Add the same variant twice with the same condition, date and cost, then once with another cost; see two holdings.

**Acceptance Scenarios**:

1. **Given** a holding of 2, **When** 3 more are added to the same portfolio with the same variant, condition, purchase date, cost currency and cost, **Then** there is one holding of 5 and the message says it was added to an existing holding.
2. **Given** a holding, **When** the same card is added with another variant, condition, purchase date, cost amount or cost currency, **Then** a separate holding is made.
3. **Given** a holding without a cost, **When** another without a cost is added and the rest matches, **Then** they merge; **When** one with a cost of 0 is added, **Then** it is separate.
4. **Given** a holding in one portfolio, **When** a matching one is added to another portfolio, **Then** each portfolio has its own.
5. **Given** a holding that has a manual price, **When** a matching one is added, **Then** a separate holding is made.

### User Story 3 - Keep what I paid in both currencies (Priority: P2)

The cost per copy is entered in USD or VND and saved in both, converted at the purchase date's exchange rate.

**Why this priority**: Gain and loss later need the cost in whichever currency the collector views, unchanged by later rate moves.

**Independent Test**: Add a holding with a cost and a past purchase date, and check both saved amounts against that date's rate.

**Acceptance Scenarios**:

1. **Given** a rate of 26,000 VND per USD on the purchase date, **When** a cost of 10 USD is saved, **Then** the holding has 10.00 USD and 260,000 VND, entered in USD.
2. **Given** the same rate, **When** a cost of 260,000 VND is saved, **Then** the holding has 260,000 VND and 10.00 USD, entered in VND.
3. **Given** no rate on the purchase date, **When** a cost is saved, **Then** the nearest earlier date's rate is used; if there is no earlier one, the nearest later one.
4. **Given** a saved cost, **When** rates change later, **Then** the saved amounts stay.
5. **Given** no rate is stored at all, **When** a holding with a cost is saved, **Then** it is refused with a message; without a cost it is saved.

### User Story 4 - See what is in a portfolio and what it is worth (Priority: P2)

From the Portfolio page the collector opens one portfolio and sees its holdings and its total value.

**Why this priority**: It shows that what was added is there and that the total moved.

**Independent Test**: Add a priced card, open the portfolio and check the list and the total; add more and check again.

**Acceptance Scenarios**:

1. **Given** the Portfolio page, **When** the collector chooses a portfolio's name, **Then** its page opens with its name, its total value and a list of holdings: card (linked to its page), set, variant, condition, quantity, purchase date and cost per copy.
2. **Given** a holding of 2 of a variant priced 12.34 USD, **When** the page is shown in USD, **Then** the total is $24.68; **When** 1 more is added, **Then** the total is $37.02 at once.
3. **Given** VND is selected, **When** the page is shown, **Then** the total is the USD market value converted at today's rate and rounded to the nearest 1,000, costs show the saved VND amounts, and the converted-values note shows.
4. **Given** holdings of variants without a price, **When** the page is shown, **Then** they count as zero and one line says how many holdings have no price.
5. **Given** an empty portfolio, **When** its page is shown, **Then** an empty state says nothing is in it yet and links to the sets.
6. **Given** another collector's portfolio address, or one that does not exist, **When** it is opened, **Then** the "not found" page shows.
7. **Given** a signed-out visitor, **When** a portfolio address is opened, **Then** the sign-in prompt shows and returns to that address.

### Edge Cases

- The chosen portfolio was deleted elsewhere: saving says "That portfolio no longer exists." and nothing is saved.
- A variant that does not belong to the card (direct request) is refused.
- A card with no variants shows no form.
- A merge that would take a holding past 100,000 is refused and nothing changes.
- The same save sent twice at the same moment merges into one holding (quantity counted twice), on a database with the current change applied.
- Saving fails (service unreachable or refused): a message says the change was not saved and what was typed is kept.
- The holdings or prices cannot be read: the portfolio page shows the error page with a retry, never an empty list or a partial total.
- VND is selected and no rate is stored: no total or converted price is shown and the page says VND is unavailable.
- A portfolio with more than 1,000 holdings lists and totals all of them.
- Collectors in time zones ahead of UTC can choose their own today.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The card page MUST let a signed-in collector add a holding by choosing portfolio, variant, condition, quantity, purchase date and optional cost per copy with its currency.
- **FR-002**: Condition (NM, LP, MP, HP, DMG) MUST be required for an ungraded variant and absent for a graded one.
- **FR-003**: Quantity MUST be a whole number from 1 to 100,000.
- **FR-004**: Purchase date MUST default to the collector's local today and be from 1996-01-01 to today; a date later than the current date in UTC+14 MUST be refused.
- **FR-005**: Cost MUST be optional and 0 or more: USD with at most 2 decimals and at most 1,000,000; VND whole and at most 25,000,000,000. Its currency MUST default to the display currency.
- **FR-006**: A cost MUST be saved in both USD and VND with the entered currency, converted once at the purchase date's rate, else the nearest earlier, else the nearest later (D19). The converted amount is rounded to 2 decimals.
- **FR-007**: An addition MUST merge into a holding of the same portfolio only when variant, condition, purchase date and cost (currency and amount in it) all match and that holding has no manual price; otherwise a new holding MUST be made. A merge MUST raise the quantity and keep the saved cost amounts.
- **FR-008**: Each collector MUST reach only their own portfolios and holdings; signed-out and unverified visitors MUST NOT be able to save.
- **FR-009**: After saving, the collector MUST see what was added, to which portfolio, and a link to it, and stay on the card page; the save control is disabled while saving.
- **FR-010**: Each portfolio MUST have a private page listing all its holdings and its total value (latest market price × quantity, summed, in the selected currency), with unpriced holdings counted as zero and their number stated. Holdings are listed newest purchase date first, then newest created.
- **FR-011**: The total MUST reflect a saved holding the next time it is looked at, with no delay.
- **FR-012**: Invalid input and failed saves MUST show a message and keep what was typed.

### Key Entities

- **Holding**: copies of one variant in one portfolio: condition, quantity, purchase date, cost per copy (USD, VND, entered currency; all or none), optional manual price (not set by this feature).
- **Portfolio**: a collector's named group of holdings.
- **Variant**: the finish, language and grade of a card; prices attach to it.
- **Exchange rate**: VND for one USD on a date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A signed-in collector can add a card they are looking at in under 30 seconds, with two choices or fewer beyond the defaults for a single ungraded copy.
- **SC-002**: In every money and merge case above, the saved quantity and amounts are exactly as stated.
- **SC-003**: The portfolio total equals the sum of price × quantity of its holdings immediately after each addition.
- **SC-004**: No collector can see or change another collector's holdings.

## Assumptions

- Adding starts on the card page only; the search-row button and "Adding to" selector are H-04.
- Editing and removing holdings are H-03; line values and gain/loss are H-05; per-item missing-price flags and banner are H-06; setting a manual price is H-07.
- Sealed products have no page of their own yet, so they cannot be added here.
- The "latest price" of a variant follows the card page's rule.
- The `holding_added` analytics event is skipped: there is no analytics tool (definition of done, item 5).
- Depends on portfolios (H-01), card pages with prices (P-04) and stored exchange rates (P-03), all done.
