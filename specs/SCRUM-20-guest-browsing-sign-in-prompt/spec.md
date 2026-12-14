# Feature Specification: Guest browsing with sign-in prompt

**Feature Branch**: `tickets/SCRUM-20`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-20 A-03 Guest browsing with sign-in prompt. As a visitor, I want to browse before signing up. Catalog, search and prices are visible signed out. Add, watch and portfolio actions open a sign-in prompt and return to the item afterward."

## Clarifications

### Session 2026-12-14

- Q: How does the return path reach the verification link, given the email text is set in the hosted Supabase project and cannot be changed by this ticket? → A: At sign-up the validated path is kept in a short-lived cookie in the visitor's browser (one hour, validated again when read). The verification link itself is unchanged. If the link is opened in another browser, the user lands on the default page.
- Q: Where does a signed-in user go after sign-in when there is no return path? → A: Unchanged: the portfolio. With a valid return path: that path.
- Q: Does the sign-in prompt replace the page or sit above it? → A: It replaces the page content (page-level), keeping the top bar, so guests can still use search and navigation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse without an account (Priority: P1)

A visitor who is not signed in can open the home page, Explore, Sets and use the search box. Nothing in these areas asks them to sign in. Prices are shown signed out too, whenever a page displays them.

**Why this priority**: The product has to be tried before anyone signs up (PRD US-1.1).

**Independent Test**: In a fresh browser with no session, open `/`, `/explore` and `/sets`, and type a query in the search box. Pages load and results appear with no redirect to sign-in.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the home, Explore or Sets page, **Then** the page loads without a sign-in redirect.
2. **Given** a signed-out visitor, **When** they search for a card, **Then** results appear as for a signed-in user.
3. **Given** a signed-out visitor, **When** a page shows a price, **Then** the price is shown without sign-in. (Price displays arrive with later tickets; this ticket must not hide them from guests.)

---

### User Story 2 - Sign-in prompt for account actions (Priority: P1)

When a signed-out visitor uses an action that needs an account (add to portfolio, watch, open the portfolio), they see a sign-in prompt instead of the action. The prompt links to sign-in and sign-up.

**Why this priority**: This is the second half of the acceptance criterion.

**Independent Test**: Signed out, open `/portfolio` (and its navigation link). A sign-in prompt appears with links to sign in and sign up.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the portfolio, **Then** a page-level sign-in prompt is shown, with links to sign in and sign up that carry the page they came from.
2. **Given** a signed-in user, **When** they open the portfolio, **Then** no prompt is shown.
3. **Given** a later ticket adds an add or watch action, **When** a guest uses it, **Then** the same prompt and return mechanism can be reused without changes to the sign-in flow.

---

### User Story 3 - Return to where the visitor was (Priority: P1)

After signing in from the prompt, the user lands back on the page they came from, for example the item they were looking at.

**Why this priority**: Without it, the prompt loses the visitor's place.

**Independent Test**: Signed out, open `/portfolio`, press Sign in, sign in with a verified account, and check the landing page is `/portfolio`.

**Acceptance Scenarios**:

1. **Given** a visitor sent to sign-in from a prompt, **When** they sign in, **Then** they land on the page they came from.
2. **Given** a visitor who chooses sign-up from the prompt, **When** they verify their email through the link in the same browser, **Then** they land on the page they came from; in another browser they land on the default page.
3. **Given** a signed-in user opens a sign-in link that has a valid return path, **When** the page loads, **Then** they are sent to that path.
4. **Given** a return path that is not an internal path (for example an address on another site, one starting with `//`, or containing a backslash), **When** the user signs in, **Then** the return path is ignored and they land on the default page.

### Edge Cases

- Return path missing, empty or too long: use the default landing page.
- Return path that points to a page that no longer exists: the user sees the normal not-found page.
- The visitor signs in with a wrong password: the error is shown and the return path is kept for the next attempt.
- The visitor requests a password reset or switches between sign-in and sign-up: the return path is kept.
- A signed-in user opens sign-in without a return path: unchanged behaviour (sent to the portfolio).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Home, Explore, Sets and search MUST work for a signed-out visitor with no sign-in redirect.
- **FR-002**: Public catalog and price data MUST be readable without an account; this ticket MUST NOT add any sign-in requirement to them.
- **FR-003**: Opening the portfolio while signed out MUST show a page-level sign-in prompt linking to `/sign-in?next=<path>` and to sign-up with the same path.
- **FR-004**: The navigation link to the portfolio MUST remain visible to guests and lead to the prompt.
- **FR-005**: The prompt and the account check MUST be reusable by later add and watch actions.
- **FR-006**: A return path MUST be accepted only if it is an internal path starting with a single `/` (not `//`, no backslash, no scheme). Anything else MUST be ignored.
- **FR-007**: The return path MUST survive sign-in, sign-up, a failed attempt, and the switch between sign-in, sign-up and password-reset pages. For email verification it is kept in a short-lived browser cookie (one hour), validated again when read; the email link and hosted email text do not change.
- **FR-008**: After a successful sign-in or verification with a valid return path, the user MUST land on that path; otherwise on the existing default.
- **FR-009**: A signed-in user opening sign-in with a valid return path MUST be sent to that path.

### Key Entities

- **Return path**: the internal page a visitor wanted before being asked to sign in. Short-lived, validated every time it is read, never stored with the account.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A signed-out visitor can open home, Explore, Sets and search with 0 sign-in screens.
- **SC-002**: 100% of tested account actions for a guest show the sign-in prompt instead of the action.
- **SC-003**: After signing in from the prompt, the user lands on the original page in 100% of tested cases, including sign-up with email verification.
- **SC-004**: 100% of tested external or malformed return paths are rejected.

## Assumptions

- The prompt is a page-level prompt, not a modal (agreed in `planning/tickets/SCRUM-20.md`, section 9).
- Only the portfolio exists as an account area today. Catalog pages, prices, add and watch come with C-03, C-04, P-04, H-02 and H-09; this ticket delivers the mechanism and applies it to what exists.
- Sign-in, sign-up, verification and reset already exist (A-01, A-02) and are extended, not rebuilt.
- Search (C-02) is built and works for guests.
- The default landing page stays as it is today.
- Public catalog and price tables are already readable by anonymous visitors in the database.
