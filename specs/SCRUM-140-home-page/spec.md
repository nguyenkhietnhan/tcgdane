# Feature Specification: Home page

**Feature Branch**: `tickets/SCRUM-140` | **Created**: 2026-12-23 | **Ticket**: SCRUM-140

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a user, I want a useful home page so that I can start searching or see my totals at once.

**Acceptance Scenarios**:

1. **Given** a guest, **When** Home opens, **Then** a greeting, a large search box, popular chips and recommended cards show, and no totals.
2. **Given** the search box, **When** a name is submitted or a chip picked, **Then** Explore opens with that name.
3. **Given** a signed-in collector, **When** Home opens, **Then** total value and profit/loss over all collections show in the chosen currency.

### Edge Cases

- A collector with no cards is told to add one, with no figures.
- Without a VND rate the totals say VND values are unavailable.
- Without priced cards the recommended part is left out.

## Requirements

- **FR-001**: Home MUST show a greeting, a search box and popular chips that lead to Explore.
- **FR-002**: Home MUST show up to 12 recommended cards, the highest priced, with a link to see all.
- **FR-003**: Only a signed-in collector MUST see total value and profit/loss, by the portfolio's rules.
- **FR-004**: The account notices (email verified, account deleted) MUST stay.

## Success Criteria

- **SC-001**: A visitor reaches card results from Home in one action.

## Clarifications

### Session 2026-12-23

- Q: What is popular and recommended without usage data? → A: A fixed list of well-known names; the highest-priced cards.
