# Feature Specification: Edit and remove holding

**Feature Branch**: `tickets/SCRUM-32`

**Created**: 2026-12-19

**Status**: Draft

**Input**: SCRUM-32 (H-03): "Quantity, condition and cost can be edited. Removal asks no more than one confirmation. Totals update." Readiness report: `planning/tickets/SCRUM-32.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Correct a holding (Priority: P1)

A signed-in collector with a verified email opens one of their portfolios, chooses to edit a holding, changes the quantity, condition or cost per unit, and saves.

**Why this priority**: a wrong entry cannot be fixed today.

**Independent Test**: edit a holding's quantity and see the list and total change.

**Acceptance Scenarios**:

1. **Given** a holding of 1 copy with a market price, **When** the collector changes the quantity to 3 and saves, **Then** the holding shows 3 and the portfolio total is three times the price.
2. **Given** an ungraded card holding, **When** the collector changes the condition and saves, **Then** the new condition is shown.
3. **Given** a holding without a cost, **When** the collector enters a cost and saves, **Then** the cost is shown, converted at the holding's purchase date's rate.
4. **Given** a holding with a cost, **When** the collector changes only the quantity, **Then** the saved cost in both currencies is unchanged.
5. **Given** a holding with a cost, **When** the collector clears the cost and saves, **Then** the holding has no cost.
6. **Given** an open edit form, **When** the collector cancels, **Then** nothing changes.
7. **Given** an invalid quantity or cost, **When** the collector saves, **Then** a message is shown next to the field, nothing is saved and what was typed stays.

---

### User Story 2 - Remove a holding (Priority: P1)

The collector removes a holding after one confirmation.

**Why this priority**: required by the ticket; a mistaken or sold entry distorts the total.

**Independent Test**: remove a holding and see it disappear and the total drop.

**Acceptance Scenarios**:

1. **Given** a portfolio with two holdings, **When** the collector chooses to remove one, **Then** one confirmation with Cancel is shown and nothing is removed yet.
2. **Given** the confirmation, **When** the collector confirms, **Then** the holding is gone, the total no longer includes it, and the portfolio list shows one holding fewer.
3. **Given** the confirmation, **When** the collector cancels, **Then** the holding stays.
4. **Given** a portfolio with one holding, **When** it is removed, **Then** the empty portfolio message is shown.

### Edge Cases

- The holding changed after the edit form or confirmation was shown (another tab, or an add that merged into it): nothing is saved or removed; the collector is told it changed and sees the current values.
- The holding no longer exists, or is not the collector's: a "no longer exists" message; the list is read again.
- The collector is signed out: they are sent to sign in and return to the portfolio.
- The email is not verified: a verify-email message; nothing changes.
- A new cost is entered but no exchange rate is stored: the cost is refused with a message; other changes are not saved either.
- A graded card has no condition field.
- An edit that makes two holdings identical leaves both.
- The change cannot be saved (service failure): a message is shown and what was typed stays.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each holding on a portfolio's page MUST offer Edit and Remove. Only one edit form or confirmation is open at a time.
- **FR-002**: The edit form MUST start with the holding's current quantity, condition, and cost per unit with the currency it was entered in.
- **FR-003**: Quantity, condition and cost per unit MUST be editable. The card, variant, portfolio and purchase date MUST NOT change.
- **FR-004**: Limits MUST be those of adding: quantity a whole number from 1 to 100,000; cost empty, or from 0 to 1,000,000 USD (at most 2 decimals) or 25,000,000,000 VND (whole); condition NM, LP, MP, HP or DMG for ungraded cards only.
- **FR-005**: A cost whose amount or currency changed MUST be converted at the FX rate of the holding's purchase date (that day's, else the nearest earlier, else the nearest later) and stored in both currencies with the entered currency. A cost whose amount and currency did not change MUST keep its stored values.
- **FR-006**: An empty cost MUST remove the stored cost.
- **FR-007**: An edit MUST NOT merge or delete any other holding, and MUST NOT change a manual price override.
- **FR-008**: A save or removal MUST apply only while the holding's quantity, condition and cost are still those the collector was shown.
- **FR-009**: Removal MUST take exactly one confirmation.
- **FR-010**: After a change, the portfolio total and the holding count MUST reflect it without a manual reload.
- **FR-011**: Only the holding's owner, signed in and verified, MUST be able to change or remove it, also for direct requests.

### Key Entities

- **Holding**: a variant in a portfolio with condition, quantity, purchase date and optional cost per unit in USD and VND.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A collector can change a holding's quantity in under 15 seconds without leaving the portfolio page.
- **SC-002**: A holding is removed with two actions: Remove, then confirm.
- **SC-003**: In every case tested, the total shown after a change equals the sum of the remaining holdings' price times quantity.
- **SC-004**: No collector can change or remove another collector's holding.

## Assumptions

- The page from H-02 (`/portfolio/[id]`) is where holdings are managed.
- Line values and gain/loss arrive with H-05; bulk actions with H-10; price override with H-07.
- No analytics event is listed for editing or removing (PRD section 13).
