# Feature Specification: Portfolio CRUD

**Feature Branch**: `tickets/SCRUM-30`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "SCRUM-30 H-01 Portfolio CRUD. As a user, I want several portfolios. Create, rename and delete. Deleting a non-empty portfolio asks for confirmation. \"Main\" cannot be deleted. No limit on portfolios. Agreed requirements: planning/tickets/SCRUM-30.md section 9."

## Clarifications

### Session 2026-12-18

- Q: Can "Main" be renamed? → A: Yes. Protection from deletion follows the default portfolio (the one made at sign-up), not its name.
- Q: Are duplicate names allowed? → A: Yes.
- Q: What counts as non-empty? → A: At least one holding. An empty portfolio is deleted without asking.
- Q: Must the database change reach the hosted database before the work is built and merged? → A: No. The app works without it, and applying it is an owner step.
- Q: Which existing portfolio becomes the default? → A: The oldest (made at sign-up), so renaming "Main" never moves the mark (changed in code review).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See my portfolios and create one (Priority: P1)

A signed-in collector opens the Portfolio page, sees all their portfolios (at least "Main") and creates another one with a name of their choice.

**Why this priority**: Without it there is only ever one portfolio; it is the core of the story.

**Independent Test**: Sign in, open Portfolio, create "Binder" and see it listed beside "Main".

**Acceptance Scenarios**:

1. **Given** a new verified account, **When** the collector opens Portfolio, **Then** the list shows one portfolio, "Main", marked "Default", with the heading "Portfolios".
2. **Given** the Portfolio page, **When** the collector enters "Binder" and chooses "Create portfolio", **Then** "Binder" appears in the list and the name field is empty again.
3. **Given** the Portfolio page, **When** the collector submits a blank name or only spaces, **Then** nothing is created and "Enter a name." is shown.
4. **Given** the Portfolio page, **When** the collector submits a name longer than 100 characters, **Then** nothing is created and "Use at most 100 characters." is shown with the typed name kept.
5. **Given** a portfolio "Binder", **When** the collector creates another "Binder", **Then** both are listed.
6. **Given** a signed-out visitor, **When** they open Portfolio, **Then** they see the sign-in prompt and no portfolio.

---

### User Story 2 - Rename a portfolio (Priority: P2)

A collector changes the name of any of their portfolios, including the default one.

**Why this priority**: Needed to correct or reorganise names, but the collection works without it.

**Independent Test**: Rename "Binder" to "For sale" and reload the page.

**Acceptance Scenarios**:

1. **Given** a portfolio "Binder", **When** the collector chooses "Rename", enters "For sale" and saves, **Then** the list shows "For sale", also after a reload.
2. **Given** the default portfolio "Main", **When** the collector renames it to "Vault", **Then** it shows "Vault", is still marked "Default" and still cannot be deleted.
3. **Given** the rename field, **When** the collector saves a blank or too long name, **Then** the old name is kept and the same message as for creating is shown.
4. **Given** the rename field, **When** the collector chooses "Cancel", **Then** nothing changes.

---

### User Story 3 - Delete a portfolio (Priority: P3)

A collector removes a portfolio they no longer need. One that holds something asks first. The default portfolio cannot be removed.

**Why this priority**: Housekeeping; the destructive action, so it needs its safeguards.

**Independent Test**: Delete an empty portfolio, then one with a holding, and check the default offers no delete.

**Acceptance Scenarios**:

1. **Given** an empty portfolio "Binder", **When** the collector chooses "Delete", **Then** it is removed without a question.
2. **Given** a portfolio with at least one holding, **When** the collector chooses "Delete", **Then** a confirmation names the portfolio and the number of holdings that will be deleted, and nothing is removed yet.
3. **Given** that confirmation, **When** the collector chooses "Delete portfolio", **Then** the portfolio and its holdings are removed.
4. **Given** that confirmation, **When** the collector chooses "Cancel", **Then** nothing is removed.
5. **Given** the default portfolio, **When** the collector looks at its actions, **Then** there is no "Delete".
6. **Given** the default portfolio, **When** a delete is attempted without the page (a direct request), **Then** it is refused and the portfolio stays.

---

### Edge Cases

- A portfolio was already deleted elsewhere (another tab or device): renaming or deleting it shows "That portfolio no longer exists." and the list refreshes.
- A portfolio that looked empty received a holding before "Delete" was chosen: the confirmation is shown instead of deleting.
- Saving fails (service unreachable or refused): a message says the change was not saved, and what was typed is kept.
- Reading the list fails: the page shows an error with a way to try again, not an empty list.
- A second portfolio the collector names "Main" is an ordinary portfolio and can be deleted.
- An account with no portfolio (made before portfolios were created at sign-up): the page shows an empty list with the create form; once the database change is applied, such accounts get a default "Main".
- Another collector's portfolio can never be seen, renamed or deleted.
- Very many portfolios: all are listed; none are silently left out.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A signed-in collector MUST see all of their own portfolios on the Portfolio page, the default one first and the others in the order they were created, each with its name and number of holdings.
- **FR-002**: The default portfolio MUST be marked "Default".
- **FR-003**: Collectors MUST be able to create a portfolio with a name. There MUST be no limit on the number of portfolios and no plan check.
- **FR-004**: Collectors MUST be able to rename any of their portfolios, including the default one.
- **FR-005**: A name MUST be trimmed, not blank and at most 100 characters; the same rule and messages apply to create and rename. Duplicate names are allowed.
- **FR-006**: Collectors MUST be able to delete any of their portfolios except the default one. Its holdings are deleted with it.
- **FR-007**: Deleting a portfolio with at least one holding MUST require an explicit confirmation; an empty one is deleted without asking.
- **FR-008**: The default portfolio MUST NOT be deletable by its owner, whether through the page or a direct request. A collector MUST NOT be able to make or unmake a portfolio the default.
- **FR-009**: Deleting the account MUST still remove the default portfolio with all other data.
- **FR-010**: Every existing account MUST get exactly one default portfolio: the oldest one (the one made at sign-up); an account with none gets a new default "Main". New accounts get a default "Main" at sign-up.
- **FR-011**: Signed-out visitors MUST see the existing sign-in prompt and be returned to the Portfolio page after signing in.
- **FR-012**: A failed read or save MUST show an error; a failed save MUST keep what was typed.
- **FR-013**: Collectors MUST only ever reach their own portfolios.
- **FR-014**: The page MUST keep working on a database that has not yet received this feature's change, treating the oldest portfolio as the default.

### Key Entities

- **Portfolio**: a named group of holdings belonging to one collector; has a creation date and says whether it is the collector's default.
- **Holding**: something owned, inside one portfolio. Not created by this feature (H-02); only counted and deleted with its portfolio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A collector can create a named portfolio from the Portfolio page in under 15 seconds.
- **SC-002**: In 100% of attempts the default portfolio survives deletion by its owner.
- **SC-003**: No portfolio with holdings is ever removed without a confirmation.
- **SC-004**: A collector with 50 portfolios sees all 50.

## Assumptions

- Choosing the active portfolio ("Adding to") is H-04, and portfolio value and contents are H-05; both are out of scope.
- No UI creates holdings yet (H-02), so non-empty cases are checked with prepared data.
- No analytics event: the PRD lists none for portfolios and there is no analytics tool.
- English only; layout follows the existing pages.
