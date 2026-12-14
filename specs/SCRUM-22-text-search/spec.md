# Feature Specification: Text search (C-02)

**Feature Branch**: `tickets/SCRUM-22`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "SCRUM-22 C-02 Text search. As a user, I want to find cards by text. Results appear as the user types, with image, name, set, number and rarity. Search is under 500 ms at p95 on the free tier, measured on a test set. Empty query shows recent searches. No results shows a suggestion. Recent searches are stored."

## Clarifications

### Session 2026-12-14

- Q: How many results are shown, and is there paging? → A: Up to 20 results, no paging; a longer match list is narrowed by typing more.
- Q: When is a search added to recent searches? → A: When the user presses Enter or opens a result, never on each keystroke.
- Q: Where do results appear? → A: In a panel under the top bar search box, on any page; there is no separate search page in this story.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find a card by typing (Priority: P1)

A visitor or signed-in user types part of a card's name, set or number into the search box and sees matching cards update as they type. Each result shows the card image, name, set, number and rarity.

**Why this priority**: Search is the main way to reach a card; browsing sets (C-03), card pages (C-04), guest browsing (A-03) and prices in results (P-05) build on it.

**Independent Test**: With the imported catalog, type "pikachu" and check that matching cards appear with image, name, set, number and rarity, without pressing a submit button.

**Acceptance Scenarios**:

1. **Given** the catalog is loaded, **When** the user types at least 2 characters and pauses briefly, **Then** matching cards are listed, each with image, name, set, number and rarity.
2. **Given** results are shown, **When** the user keeps typing, **Then** the list updates to the new text and an older, slower answer never replaces a newer one.
3. **Given** a card has no image or no rarity, **When** it appears in results, **Then** a placeholder image is shown and the rarity is left blank, and the row still works.
4. **Given** the user is signed out, **When** they search, **Then** search works the same as when signed in.
5. **Given** a query that matches a card's name together with its number (for example "pikachu 025") or part of a name ("char"), or differs only in case or accents ("pokemon" and "Pokémon"), **When** the user searches, **Then** the matching cards are found.
6. **Given** results are loading, **When** the answer has not arrived, **Then** loading rows are shown; **Given** the search fails, **Then** an error with a retry action is shown.

---

### User Story 2 - Search stays fast (Priority: P1)

Results arrive quickly enough to feel instant while typing.

**Why this priority**: The ticket sets an explicit target: under 500 ms at p95 on the free tier.

**Independent Test**: Run a fixed list of 50 or more queries against the imported catalog many times and record the response time; p95 must be under 500 ms. The catalog size and the p50 and p95 are stated in the pull request.

**Acceptance Scenarios**:

1. **Given** the imported catalog and a fixed list of 50 or more queries, **When** each query is run repeatedly, **Then** the p95 server response time is under 500 ms.

---

### User Story 3 - Revisit recent searches (Priority: P2)

With an empty search box, the user sees the searches they made before and can tap one to run it again.

**Why this priority**: Saves retyping, but search works without it.

**Independent Test**: Search for two different terms, clear the box, and check both appear, newest first.

**Acceptance Scenarios**:

1. **Given** the user has searched before, **When** the search box is empty, **Then** recent searches are listed, newest first, and choosing one runs it.
2. **Given** the user searches for a term already in the list, **When** the list is shown again, **Then** the term appears once, at the top.
3. **Given** more than 10 searches, **When** the list is shown, **Then** only the latest 10 are kept.
4. **Given** recent searches exist, **When** the user chooses to clear them, **Then** the list is emptied.
5. **Given** the user reloads the page or comes back later in the same browser, **When** the box is empty, **Then** the recent searches are still there.
6. **Given** no searches were made yet, **When** the box is empty, **Then** a short empty state is shown.

---

### User Story 4 - Helpful answer when nothing matches (Priority: P2)

When no card matches, the user gets a suggestion on what to do next.

**Why this priority**: Prevents a dead end.

**Independent Test**: Search for "zzzzqx" and check that a tip and a link to browse sets appear.

**Acceptance Scenarios**:

1. **Given** a query with no matches, **When** the answer arrives, **Then** the user sees a tip ("Try a shorter name or check the spelling") and a link to browse sets.

### Edge Cases

- Empty or whitespace-only query: shows recent searches, not an error.
- Fewer than 2 characters: no search is run; recent searches stay visible.
- Very long input: cut to a maximum length; special characters (including `%` and `_`) are treated as plain text.
- Many matches: only the first 20 are shown.
- Offline or service error: error state with retry; recent searches are still shown.
- Browser storage unavailable or full: search still works; recent searches are simply not kept.
- Card with no image (about 26% in the sample) or no rarity (about 16%): placeholder and blank, as above.
- A result's link target (the card page) is built in C-04; until then it may lead to a placeholder.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST let any visitor, signed in or not, search Pokémon cards by text.
- **FR-002**: The system MUST update results as the user types, after a 200 ms pause and from 2 characters.
- **FR-003**: Each result MUST show image, name, set, number and rarity.
- **FR-004**: The system MUST match on card name (partial words, any case, with or without accents) and on set and number.
- **FR-005**: The system MUST ignore answers to older queries once a newer query was sent.
- **FR-006**: The system MUST cap the query length and show at most 20 results with no paging, and treat special characters as plain text.
- **FR-007**: The system MUST show loading rows while waiting and an error with retry on failure.
- **FR-008**: With an empty query, the system MUST show the user's recent searches, newest first, without duplicates, at most 10, each runnable by choosing it.
- **FR-014**: A search is added to recent searches only when the user presses Enter or opens a result.
- **FR-015**: Results MUST appear in a panel under the top bar search box, on any page.
- **FR-009**: Recent searches MUST be stored in the user's browser, for signed-in and signed-out visitors alike. Nothing about them is stored on the server.
- **FR-010**: The user MUST be able to clear recent searches.
- **FR-011**: With no results, the system MUST show a tip and a link to browse sets.
- **FR-012**: The top bar's search, now shown as unavailable, MUST become the working search entry.
- **FR-013**: Results MUST NOT show prices (added by P-05).

### Key Entities

- **Card (product)**: name, number, rarity, image, belongs to one set.
- **Set**: name and code, groups cards.
- **Recent search**: a text the user searched, kept in the browser with its order.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Search answers in under 500 ms at p95, measured on the imported catalog with a fixed list of 50 or more queries.
- **SC-002**: A user finds a known card by typing part of its name and sees it in the first page of results for each query in the test list.
- **SC-003**: A returning user sees their last searches without retyping, in the same browser.
- **SC-004**: A search with no matches always ends in a visible next step (tip and link), never a blank page.

## Assumptions

- Catalog data comes from C-01 (Done); the hosted catalog size is unknown, so the speed check runs against a local import, and the PR says so.
- English only, Pokémon only.
- No trending searches, `search_performed` analytics event or search rate limit; these are follow-ups.
- Recent searches live in the browser only (agreed in the ticket analysis, section 9); no new database table.
- The sets page (C-03) may still be a placeholder when this ships; the link points to it.
