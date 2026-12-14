# SCRUM-52: Look up a set by game as well as code - Test Cases

- **Source:** specs/SCRUM-52-set-lookup-by-game/spec.md (Jira https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-52)
- **Generated:** 2026-12-14
- **Total:** 11 test cases (P1: 3, P2: 4, P3: 4)
- **Labels:** automation: 11, regression: 7

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Same set code in two games opens each game's own cards | P1 | US1-1, US1-2, FR-001, FR-002 | automation, regression |
| TC-002 | Set link in the sets list carries the set's own game and code | P1 | US1-3, FR-003 | automation, regression |
| TC-003 | Set link on a card page opens the card's own game's set | P1 | US1-4, FR-003 | automation, regression |
| TC-004 | Page controls keep the game in the address | P2 | US1-5 | automation, regression |
| TC-005 | Old address /sets/<code> goes to /sets/pokemon/<code> | P2 | US2-1, FR-005 | automation, regression |
| TC-006 | Unknown game shows the not-found page | P2 | US2-2, FR-004 | automation, regression |
| TC-007 | Known game with a code that exists only in another game shows not-found | P2 | US2-3, FR-004 | automation, regression |
| TC-008 | Old address keeps the page number | P3 | Edge case: old address, FR-005 | automation |
| TC-009 | Game name in another letter case shows not-found | P3 | Clarification: case-sensitive, FR-004a | automation |
| TC-010 | Code with special characters stays correctly encoded in links | P3 | Edge case: special characters | automation |
| TC-011 | Bad and past-the-end page numbers behave as before | P3 | Edge case: page numbers | automation |

## Test cases

### TC-001: Same set code in two games opens each game's own cards

- **Priority:** P1 (the whole point of the ticket)
- **Labels:** automation, regression
- **Label reason:** automation: browser steps and visible card names, data seeded through the REST helper; regression: core correctness of set browsing that later changes could break.
- **Regression folder:** regression/sets (existing folder for the set pages)
- **Source:** AC-1 (Two sets with the same code in different games each open their own cards); US1-1, US1-2
- **Objective:** Confirm that each address shows only the set and cards of its own game.
- **Preconditions:** Two games, A and B, each hold a set with the same code "x1" and different cards (names unique per game).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set address of game A with code x1 | `/sets/<game A>/x1` | The set page loads |
| 2 | Read the heading and the cards | N/A | Only game A's set name and cards are shown; none of game B's |
| 3 | Open the set address of game B with code x1 | `/sets/<game B>/x1` | The set page loads |
| 4 | Read the heading and the cards | N/A | Only game B's set name and cards are shown; none of game A's |

**Expected Result (overall):** The same code opens two different sets, each with only its own cards.

---

### TC-002: Set link in the sets list carries the set's own game and code

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: click a link and read the URL and page; regression: every set entry point depends on it.
- **Regression folder:** regression/sets
- **Source:** US1-3, FR-003
- **Objective:** Confirm that opening a set from the list leads to that set's game and code.
- **Preconditions:** Games A and B each hold a set with code "x1" and different names; both appear on the sets list.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sets list | `/sets` | Both sets are listed |
| 2 | Click game B's set | N/A | The address is `/sets/<game B>/x1` |
| 3 | Read the heading | N/A | It is game B's set name |

**Expected Result (overall):** The list link opens the set of the game it was built from.

---

### TC-003: Set link on a card page opens the card's own game's set

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser navigation with visible heading; regression: the card page is a main entry point to a set.
- **Regression folder:** regression/sets
- **Source:** US1-4, FR-003
- **Objective:** Confirm that the set link on a card page opens the set of the card's game, not another game's set with the same code.
- **Preconditions:** Games A and B each hold a set with code "x1"; game B's set has a card.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page of game B's card | `/cards/<id>` | The card page loads |
| 2 | Click the set name link | N/A | The address is `/sets/<game B>/x1` |
| 3 | Read the heading and the cards | N/A | It is game B's set, and the card is listed |

**Expected Result (overall):** The card page leads to its own game's set.

---

### TC-004: Page controls keep the game in the address

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: click Next and read the URL; regression: paging links are built from the address and are easy to break.
- **Regression folder:** regression/sets
- **Source:** US1-5
- **Objective:** Confirm that moving between pages of a set keeps the game in the address.
- **Preconditions:** A set with more than 24 cards (two pages) in a game.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | `/sets/<game>/<code>` | Page 1 shows |
| 2 | Click the next page control | N/A | The address is `/sets/<game>/<code>?page=2` |
| 3 | Click the previous page control | N/A | The address is `/sets/<game>/<code>` |

**Expected Result (overall):** The game segment stays in every page address.

---

### TC-005: Old address /sets/<code> goes to /sets/pokemon/<code>

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: browser redirect visible in the URL; regression: protects existing bookmarks.
- **Regression folder:** regression/sets
- **Source:** US2-1, FR-005
- **Objective:** Confirm that a Pokémon set opened by its old address ends on the new address.
- **Preconditions:** A Pokémon set with code "sv1" exists (seeded under the game "pokemon").

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the old address | `/sets/sv1` | The browser is taken to another address |
| 2 | Read the address and the page | N/A | The address is `/sets/pokemon/sv1` and the Pokémon set shows |

**Expected Result (overall):** The old address reaches the same set under the new address.

---

### TC-006: Unknown game shows the not-found page

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible not-found page; regression: unknown values must not show another set.
- **Regression folder:** regression/sets
- **Source:** US2-2, FR-004
- **Objective:** Confirm that a game that does not exist shows not-found.
- **Preconditions:** No game with the name "nogame".

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a set address with that game | `/sets/nogame/sv1` | The not-found page is shown |

**Expected Result (overall):** No set is shown for an unknown game.

---

### TC-007: Known game with a code that exists only in another game shows not-found

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible not-found page; regression: this is the exact mix-up the ticket prevents.
- **Regression folder:** regression/sets
- **Source:** US2-3, FR-004
- **Objective:** Confirm that a code is looked up only inside the named game.
- **Preconditions:** Game A has a set with code "only-a"; game B has no set with that code.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the address with game B and code "only-a" | `/sets/<game B>/only-a` | The not-found page is shown |
| 2 | Open the address with game A and the same code | `/sets/<game A>/only-a` | Game A's set shows |

**Expected Result (overall):** A code from another game never opens a set.

---

### TC-008: Old address keeps the page number

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: URL check in the browser; no regression: a detail of a temporary compatibility path.
- **Source:** Edge case: old address redirects with the page number kept; FR-005
- **Objective:** Confirm the page number survives the redirect.
- **Preconditions:** A Pokémon set with code "sv1" with more than 24 cards.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the old address with a page | `/sets/sv1?page=2` | The address becomes `/sets/pokemon/sv1?page=2` and page 2 shows |

**Expected Result (overall):** The redirect keeps `?page=2`.

---

### TC-009: Game name in another letter case shows not-found

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible not-found page; no regression: a minor spelling rule.
- **Source:** Clarification: the game name is case-sensitive; FR-004a
- **Objective:** Confirm that only the stored lowercase name works.
- **Preconditions:** The game "pokemon" and its set "sv1" exist.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the address with the game name in capitals | `/sets/Pokemon/sv1` | The not-found page is shown |
| 2 | Open the address with the stored name | `/sets/pokemon/sv1` | The set shows |

**Expected Result (overall):** Only the exact lowercase game name opens a set.

---

### TC-010: Code with special characters stays correctly encoded in links

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: link and page checked in the browser; no regression: edge detail.
- **Source:** Edge case: codes or game names with special characters stay correctly encoded
- **Objective:** Confirm that a set whose code has a character needing encoding opens from its list link.
- **Preconditions:** A set with a code containing a space or "&" (for example "a b&c") in a game.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sets list and click that set | N/A | The set page opens with the encoded code in the address |
| 2 | Read the heading | N/A | It is that set's name |

**Expected Result (overall):** The link opens the right set with the code encoded.

---

### TC-011: Bad and past-the-end page numbers behave as before

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible not-found page; no regression: already covered by the existing set regression specs.
- **Source:** Edge case: bad, past-the-end or repeated page numbers behave as before
- **Objective:** Confirm page-number handling on the new address.
- **Preconditions:** A set with 30 cards (two pages).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set with a bad page | `/sets/<game>/<code>?page=abc` | The not-found page is shown |
| 2 | Open the set with a page past the end | `/sets/<game>/<code>?page=3` | The not-found page is shown |
| 3 | Open the set with page 0 | `/sets/<game>/<code>?page=0` | The not-found page is shown |

**Expected Result (overall):** Page numbers behave as they did on the old address.

---

## Not covered or unclear

- Acceptance criterion 2 ("pgTAP tests and Playwright specs for set browsing still pass") is a check on the test suites themselves, not a browser case; it is verified by running them (FR-008).
- FR-006 and FR-007 (new migration, same access, database test with two games sharing a code) are database checks for pgTAP, not manual or browser cases.
- Whether search results link to a set is to be re-checked during the work (spec clarification); no case written.
