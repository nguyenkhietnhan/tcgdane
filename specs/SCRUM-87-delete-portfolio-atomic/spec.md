# Feature Specification: Delete a portfolio only with the holding count the collector confirmed

**Feature Branch**: `tickets/SCRUM-87`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "SCRUM-87 [Portfolio] Check the holding count and delete the portfolio in one step. Today the count is read in one request and the portfolio deleted in a second, so a holding saved in between is removed without confirmation. Agreed requirements: planning/tickets/SCRUM-87.md section 9."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - No holding is deleted without being confirmed (Priority: P1)

A collector deletes a portfolio. If it holds more holdings than they agreed to delete, including one saved while the delete is running, nothing is removed and they are asked again with the current count.

**Why this priority**: losing a holding the collector never agreed to delete cannot be undone. It breaks SC-003 of SCRUM-30.

**Independent Test**: Start a delete of an empty portfolio while a holding is being saved into it from a second connection; the portfolio and the holding stay and the collector is asked about 1 holding.

**Acceptance Scenarios**:

1. **Given** an empty portfolio shown on the page, **When** a holding is saved into it elsewhere and the collector then chooses "Delete", **Then** nothing is removed and the confirmation names 1 holding.
2. **Given** a confirmation for 1 holding, **When** a second holding is saved before the collector confirms, **Then** nothing is removed and the confirmation now names 2 holdings.
3. **Given** a holding is being saved (or moved in) while the delete runs, **When** that save completes first, **Then** the delete counts it and does not remove the portfolio unless the collector confirmed it.
4. **Given** the delete runs first, **When** a holding is saved into the same portfolio at that moment, **Then** that save is refused and no saved holding disappears.

---

### User Story 2 - Deleting works as before (Priority: P2)

Every other delete behaviour from SCRUM-30 is unchanged.

**Why this priority**: the fix must not take away or weaken an existing behaviour.

**Independent Test**: The SCRUM-30 delete checks pass without change.

**Acceptance Scenarios**:

1. **Given** an empty portfolio, **When** the collector chooses "Delete", **Then** it is removed without a confirmation.
2. **Given** a portfolio with holdings, **When** the collector confirms the count shown (or holds fewer by then), **Then** the portfolio and its holdings are removed.
3. **Given** the default portfolio, **When** a delete is attempted by a direct request, **Then** it is refused and the portfolio stays.
4. **Given** a portfolio already deleted elsewhere, or another collector's portfolio, **When** a delete is requested, **Then** "That portfolio no longer exists." is shown and nothing changes.
5. **Given** a signed-in collector with an unverified email, **When** they delete, **Then** they see "Your change was not saved. Please try again." and nothing changes.

---

### Edge Cases

- A negative, missing or non-whole confirmed count from a direct request counts as 0 confirmed, so it never deletes holdings.
- A signed-out caller is sent to sign in, as today.
- The new database change is not yet applied to a database: deleting still works the old way (count, then delete) rather than failing.
- The delete itself fails (service error): nothing is removed and the collector sees "Your change was not saved. Please try again."

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST check the holding count and delete the portfolio as one indivisible step, so that no holding can be added between the check and the removal.
- **FR-002**: A portfolio MUST NOT be deleted when it holds more holdings than the collector confirmed.
- **FR-003**: When it is not deleted for that reason, the collector MUST be asked again with the current count.
- **FR-004**: The other delete rules and messages of SCRUM-30 (FR-006 to FR-010: default protection, confirmation only for a non-empty portfolio, own data only, verified email to save) MUST be unchanged.
- **FR-005**: Deleting MUST keep working on a database that does not have the new database change yet, with the previous behaviour.

### Key Entities

- **Portfolio**: a collector's named group of holdings; one is the default and cannot be deleted.
- **Holding**: something owned inside one portfolio; deleted with its portfolio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of attempts, including with holdings saved at the same moment, no holding is removed by a portfolio delete unless the confirmed count covered it.
- **SC-002**: All SCRUM-30 delete scenarios still behave the same.

## Assumptions

- The confirmation is about the number of holdings, as in SCRUM-30, not which holdings they are.
- Holdings cannot yet be created in the UI (H-02, SCRUM-31), so concurrent cases are exercised through direct data access.
- A collector deleting their own portfolio by calling the data API directly is a deliberate act and outside this fix.
- Applying the database change to the hosted database is a manual step for the owner.
