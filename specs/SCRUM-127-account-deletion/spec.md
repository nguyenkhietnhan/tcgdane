# Feature Specification: Account deletion (SCRUM-127)

**Feature Branch**: `tickets/SCRUM-127`

**Created**: 2026-12-23

**Status**: Draft

**Input**: SCRUM-127 (A-02): "As a collector, I want to delete my account so that my data is removed." Analysis and agreed decisions: `planning/tickets/SCRUM-127.md` (section 9).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Delete my account (Priority: P1)

A signed-in collector opens "Delete account" from the account menu, reads what will be removed, confirms, and is signed out with all their data gone.

**Why this priority**: It is the whole ticket, and the constitution (VI) requires it at launch.

**Independent Test**: With two accounts that both hold cards, delete one; its data is gone and the other's is unchanged.

**Acceptance Scenarios**:

1. **Given** a signed-in collector, **When** they open the account menu, **Then** it offers "Delete account", leading to `/account`.
2. **Given** `/account`, **When** the collector ticks the confirmation and deletes, **Then** their account and all their data are removed, they are signed out and the home page says the account was deleted.
3. **Given** `/account`, **When** they try to delete without ticking the confirmation, **Then** nothing is removed and a message asks for it.
4. **Given** a second collector, **When** the first deletes their account, **Then** none of the second's data or sessions change.
5. **Given** a visitor who is not signed in, **When** they open `/account`, **Then** they are asked to sign in and nothing can be deleted.
6. **Given** a deleted account, **When** someone signs in with its email and password, **Then** it is refused; signing up again with that email makes a new, empty account.

### Edge Cases

- The deletion fails: nothing is removed, the collector stays signed in and sees an error.
- Another device is still signed in to the deleted account: it is signed out.
- A password reset link sent before the deletion no longer works.
- An unverified but signed-in account can be deleted too.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A signed-in collector MUST be able to reach account deletion from the account menu (page `/account`, titled "Account").
- **FR-002**: The page MUST say which account is signed in, what will be removed and that it cannot be undone.
- **FR-003**: Deletion MUST require a ticked confirmation, checked on the server.
- **FR-004**: The account to delete MUST come only from the server-checked sign-in, never from the submitted form.
- **FR-005**: Deletion MUST remove the collector's user record, sessions, sign-in methods, pending reset links, profile, portfolios, holdings and watches, all or nothing.
- **FR-006**: Deletion MUST NOT change any other collector's data.
- **FR-007**: After deletion the sign-in cookies MUST be cleared and the collector MUST see a confirmation on the home page.
- **FR-008**: A visitor who is not signed in MUST get the sign-in prompt, and a deletion request from them MUST delete nothing.
- **FR-009**: A database test MUST prove another user's rows are untouched by a deletion made with the access the app itself has.

### Key Entities

- **Account**: the user record with its sessions, sign-in methods and pending reset links.
- **Collection data**: profile, portfolios, holdings, watches.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a deletion, no record that identifies or belongs to that collector remains.
- **SC-002**: After a deletion, the other collectors' record counts are unchanged.
- **SC-003**: A collector can delete their account in under a minute from any page.

## Assumptions

- Only the local-first app changes; the old Vercel and Supabase app is not touched.
- No password re-entry, no grace period, no email about the deletion.
- Data export is not part of this ticket.
