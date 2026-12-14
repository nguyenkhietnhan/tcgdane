# SCRUM-22: C-02 Text search - Test Cases

- **Source:** specs/SCRUM-22-text-search/spec.md (acceptance criteria and edge cases as in Jira SCRUM-22)
- **Generated:** 2026-12-14
- **Total:** 20 test cases (P1: 6, P2: 6, P3: 8)
- **Labels:** automation: 18, regression: 7

Acceptance criteria numbering used in the Source column: AC-1 results appear as the user types with image, name, set, number and rarity; AC-2 p95 under 500 ms on a test set; AC-3 empty query shows recent searches; AC-4 no results shows a suggestion; AC-5 recent searches are stored.

Test data note: browser cases assume a small, known set of cards loaded into the test database (for example "Pikachu" cards from two sets, a card with no image, a card with no rarity, and more than 20 cards whose name contains "Pi").

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Typing shows matching cards with image, name, set, number and rarity | P1 | AC-1 | automation, regression |
| TC-002 | Search response time p95 is under 500 ms on the test set | P1 | AC-2 | none |
| TC-003 | Empty search box shows recent searches | P1 | AC-3 | automation, regression |
| TC-004 | No matches shows a tip and a link to browse sets | P1 | AC-4 | automation, regression |
| TC-005 | Recent searches are still there after reload | P1 | AC-5 | automation, regression |
| TC-006 | Signed-out visitor can search | P1 | User story | automation, regression |
| TC-007 | An older, slower answer does not replace a newer one | P2 | AC-1 | automation |
| TC-008 | Search matches part of a name, name plus number, case and accents | P2 | AC-1 | automation, regression |
| TC-009 | Loading rows are shown while waiting | P2 | AC-1 | automation |
| TC-010 | Failed search shows an error with retry | P2 | Edge case: service error | automation, regression |
| TC-011 | Repeated search appears once at the top; list keeps the latest 10 | P2 | AC-5 | automation |
| TC-012 | Recent searches can be cleared | P2 | AC-5 | automation |
| TC-013 | Card without image or rarity still shows as a usable row | P3 | Edge case: no image or rarity | automation |
| TC-014 | Empty or whitespace-only query shows recent searches, not an error | P3 | Edge case: empty query | automation |
| TC-015 | Fewer than 2 characters runs no search | P3 | Edge case: minimum length | automation |
| TC-016 | Very long input and special characters are treated as plain text | P3 | Edge case: long input, `%` and `_` | automation |
| TC-017 | At most 20 results are shown | P3 | Edge case: many matches | automation |
| TC-018 | Search works when browser storage is unavailable | P3 | Edge case: storage unavailable | automation |
| TC-019 | A search is saved only on Enter or opening a result | P3 | Edge case: when a search is saved | automation |
| TC-020 | Search box and results panel work on any page | P3 | Edge case: results panel on any page | none |

## Test cases

### TC-001: Typing shows matching cards with image, name, set, number and rarity

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: every step and result is visible in the browser, with seeded card data; regression: it is the main flow of the feature.
- **Regression folder:** regression/search
- **Source:** AC-1 (results appear as the user types, with image, name, set, number and rarity)
- **Objective:** Check that results update while typing and each row shows the five fields.
- **Preconditions:** Test catalog loaded; browser has no recent searches.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | Page loads with the search box in the top bar |
| 2 | Click into the search box and type, without pressing Enter | pika | A results panel opens under the search box |
| 3 | Wait briefly | N/A | Matching cards are listed |
| 4 | Look at the first row | N/A | It shows an image, the card name, the set, the number and the rarity |

**Expected Result (overall):** Results appear without a submit action, and each row shows image, name, set, number and rarity.

---

### TC-002: Search response time p95 is under 500 ms on the test set

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a timing measurement against the imported catalog with a script, not a browser pass or fail; regression: measured on release, not a browser check.
- **Source:** AC-2 (under 500 ms at p95 on the free tier, measured on a test set)
- **Objective:** Check the response time target.
- **Preconditions:** Catalog imported (local import is fine); a fixed list of 50 or more queries.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the timing script with the fixed query list, repeating each query many times | 50 or more queries | The script finishes and prints the catalog size, p50 and p95 |
| 2 | Read the p95 | N/A | p95 server response time is under 500 ms |
| 3 | Note the catalog size and p50 and p95 in the pull request | N/A | The numbers are recorded |

**Expected Result (overall):** p95 is under 500 ms on the stated test set.

---

### TC-003: Empty search box shows recent searches

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser-only steps and visible list; regression: main flow of the feature.
- **Regression folder:** regression/search
- **Source:** AC-3 (empty query shows recent searches)
- **Objective:** Check that earlier searches are listed, newest first, and can be run again.
- **Preconditions:** Test catalog loaded; browser has no recent searches.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term in the search box and press Enter | pikachu | Results for "pikachu" are shown |
| 2 | Clear the box, type another term and press Enter | charizard | Results for "charizard" are shown |
| 3 | Clear the search box | N/A | The recent searches list shows "charizard" first, then "pikachu" |
| 4 | Click "pikachu" in the list | N/A | The search runs and results for "pikachu" are shown |

**Expected Result (overall):** With an empty query the user sees recent searches, newest first, and choosing one runs it.

---

### TC-004: No matches shows a tip and a link to browse sets

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible text and link in the browser; regression: dead-end prevention is a stable rule.
- **Regression folder:** regression/search
- **Source:** AC-4 (no results shows a suggestion)
- **Objective:** Check the no-results answer.
- **Preconditions:** Test catalog loaded.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term that matches no card | zzzzqx | N/A |
| 2 | Wait for the answer | N/A | No card rows are shown |
| 3 | Read the panel | N/A | The tip "Try a shorter name or check the spelling" and a link to browse sets are shown |

**Expected Result (overall):** A search with no matches ends in a visible next step, not a blank panel.

---

### TC-005: Recent searches are still there after reload

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: reload and visible list in the browser; regression: persistence is what AC-5 requires and later changes could break it.
- **Regression folder:** regression/search
- **Source:** AC-5 (recent searches are stored)
- **Objective:** Check that recent searches survive a page reload in the same browser.
- **Preconditions:** Test catalog loaded; browser has no recent searches.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search and press Enter | pikachu | Results are shown |
| 2 | Reload the page | N/A | Page loads again |
| 3 | Click into the empty search box | N/A | "pikachu" is listed under recent searches |

**Expected Result (overall):** Recent searches are kept across reloads in the same browser.

---

### TC-006: Signed-out visitor can search

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: a signed-out browser session is enough; regression: guest access is a stated rule (A-03, PRD US-1.1).
- **Regression folder:** regression/search
- **Source:** User story and spec scenario "signed out, search works the same as signed in"
- **Objective:** Check that search and recent searches work without an account.
- **Preconditions:** Test catalog loaded; the browser is not signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The top bar shows sign-in and sign-up links, and the search box |
| 2 | Type a term and press Enter | pikachu | Matching cards are listed with no sign-in prompt |
| 3 | Clear the box | N/A | "pikachu" is listed under recent searches |

**Expected Result (overall):** Search and recent searches work for a visitor who is not signed in.

---

### TC-007: An older, slower answer does not replace a newer one

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: the browser test can delay one answer and check the list; regression: a timing detail, not a release check.
- **Source:** AC-1 and spec scenario "an older, slower answer never replaces a newer one"
- **Objective:** Check that the list always shows the latest query.
- **Preconditions:** Test catalog loaded; the first query's answer is delayed in the test.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term; its answer is delayed | pi | Loading rows are shown |
| 2 | Keep typing before the first answer arrives | pika | Results for "pika" are shown |
| 3 | Let the delayed answer for "pi" arrive | N/A | The list still shows the results for "pika" |

**Expected Result (overall):** The list matches the last typed text.

---

### TC-008: Search matches part of a name, name plus number, case and accents

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible results for fixed queries; regression: matching rules are stable and other changes could break them.
- **Regression folder:** regression/search
- **Source:** AC-1 and spec scenario on partial names, name with number, case and accents
- **Objective:** Check that each query form finds the card.
- **Preconditions:** Test catalog contains a card named "Pikachu" with number 025 and a card whose name has an accent (for example "Pokémon ..."); the exact names come from the test data.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search a part of a name | pika | The Pikachu card is listed |
| 2 | Search in different case | PIKACHU | The same card is listed |
| 3 | Search name plus number | pikachu 025 | The card with number 025 is listed |
| 4 | Search without the accent | pokemon | The accented card is listed |

**Expected Result (overall):** Each form of query finds the matching card.

---

### TC-009: Loading rows are shown while waiting

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: the test can delay the answer and check visible rows; regression: cosmetic, not a release check.
- **Source:** Spec scenario "loading rows are shown" (PRD 4.2 states)
- **Objective:** Check the loading state.
- **Preconditions:** The answer to the search is delayed in the test.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term | pikachu | N/A |
| 2 | Look at the panel before the answer arrives | N/A | Loading rows are shown |
| 3 | Let the answer arrive | N/A | Loading rows are replaced by results |

**Expected Result (overall):** The panel shows loading rows until results arrive.

---

### TC-010: Failed search shows an error with retry

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: the test can make the search request fail and check visible text and the retry control; regression: error handling is a stable rule.
- **Regression folder:** regression/search
- **Source:** Edge case: offline or service error (error state with retry; recent searches still shown)
- **Objective:** Check the error state and retry.
- **Preconditions:** Test catalog loaded; the browser has one recent search; the search request is made to fail.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term | pikachu | An error message with a retry action is shown |
| 2 | Clear the box | N/A | The recent searches are still listed |
| 3 | Stop failing the request, type the term again and click retry | pikachu | Results are shown |

**Expected Result (overall):** A failure shows an error with retry, and recent searches stay available.

---

### TC-011: Repeated search appears once at the top; list keeps the latest 10

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible list order and length; regression: detail of list handling, covered by TC-003.
- **Source:** AC-5 and spec scenarios "appears once, at the top" and "only the latest 10"
- **Objective:** Check de-duplication and the cap.
- **Preconditions:** Browser has no recent searches.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search 11 different terms, pressing Enter each time | term01 to term11 | N/A |
| 2 | Clear the box | N/A | 10 recent searches are listed; "term01" is not listed |
| 3 | Search an earlier term again and press Enter | term05 | N/A |
| 4 | Clear the box | N/A | "term05" appears once, at the top |

**Expected Result (overall):** The list holds at most 10 searches, newest first, with no duplicates.

---

### TC-012: Recent searches can be cleared

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: click and visible list; regression: minor control.
- **Source:** AC-5 and spec scenario "the user chooses to clear them"
- **Objective:** Check the clear action.
- **Preconditions:** Browser has at least one recent search.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Clear the search box | N/A | Recent searches are listed |
| 2 | Choose the clear action | N/A | The list is emptied and the short empty state is shown |
| 3 | Reload the page and clear the box | N/A | Still no recent searches |

**Expected Result (overall):** Clearing removes all recent searches, also after reload.

---

### TC-013: Card without image or rarity still shows as a usable row

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible placeholder and blank in the browser with seeded cards; regression: minor display detail.
- **Source:** Edge case: card with no image or no rarity
- **Objective:** Check the fallbacks.
- **Preconditions:** Test catalog has one card with no image and one with no rarity.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search the card with no image | name from test data | The row shows a placeholder image and the other fields |
| 2 | Search the card with no rarity | name from test data | The row shows a blank rarity and the other fields |

**Expected Result (overall):** Both rows are shown and usable.

---

### TC-014: Empty or whitespace-only query shows recent searches, not an error

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible state in the browser; regression: edge detail.
- **Source:** Edge case: empty or whitespace-only query
- **Objective:** Check that blank input is not an error.
- **Preconditions:** Browser has one recent search.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type only spaces in the search box | three spaces | No error is shown |
| 2 | Look at the panel | N/A | Recent searches are listed |

**Expected Result (overall):** Whitespace input behaves like an empty query.

---

### TC-015: Fewer than 2 characters runs no search

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible list after typing one character; regression: edge detail.
- **Source:** Edge case: fewer than 2 characters
- **Objective:** Check the minimum length.
- **Preconditions:** Browser has one recent search.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type one character | p | No card results are shown |
| 2 | Look at the panel | N/A | Recent searches stay visible |
| 3 | Type a second character | pi | Matching cards are listed |

**Expected Result (overall):** Search starts from 2 characters.

---

### TC-016: Very long input and special characters are treated as plain text

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible results and no error for fixed input; regression: edge detail.
- **Source:** Edge case: very long input; `%` and `_` as plain text
- **Objective:** Check that the input cannot break the search or act as a wildcard.
- **Preconditions:** Test catalog loaded.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a very long text | 500 characters | No error page; the input is cut or answered with no results |
| 2 | Type a wildcard character | % | No cards are listed because of the wildcard; no error |
| 3 | Type an underscore with a letter | _i | No cards are listed because of the wildcard; no error |

**Expected Result (overall):** The page stays usable and wildcards match nothing special.

---

### TC-017: At most 20 results are shown

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: counting visible rows with seeded data; regression: edge detail.
- **Source:** Edge case: many matches (first 20, no paging)
- **Objective:** Check the cap.
- **Preconditions:** Test catalog has more than 20 cards whose name contains "pi".

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term with more than 20 matches | pi | Results are listed |
| 2 | Count the rows and look for paging | N/A | 20 rows; no next page or load-more control |

**Expected Result (overall):** Only the first 20 results are shown.

---

### TC-018: Search works when browser storage is unavailable

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: the test can block storage and check visible results; regression: edge detail.
- **Source:** Edge case: browser storage unavailable or full
- **Objective:** Check that search does not depend on storage.
- **Preconditions:** Browser storage is blocked or throws errors in the test.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term and press Enter | pikachu | Matching cards are listed, no error |
| 2 | Clear the box | N/A | No recent searches are kept; no error |

**Expected Result (overall):** Search works; recent searches are simply not kept.

---

### TC-019: A search is saved only on Enter or opening a result

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: visible list after typing versus after Enter; regression: detail, covered by TC-003.
- **Source:** Edge case: when a search is added to recent searches (clarification)
- **Objective:** Check that typing alone does not save.
- **Preconditions:** Browser has no recent searches.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Type a term without pressing Enter | pika | Results are shown |
| 2 | Clear the box | N/A | No recent searches are listed |
| 3 | Type the term, press Enter, clear the box | pika | "pika" is listed |
| 4 | Clear recent searches, type a term and open a result, then return to an empty box | pika | "pika" is listed |

**Expected Result (overall):** Only Enter or opening a result saves a search.

---

### TC-020: Search box and results panel work on any page

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no pass/fail rule beyond TC-001 repeated on each page, so left to manual checking of a few pages; regression: not labelled for the same reason.
- **Source:** Edge case: results appear in a panel under the top bar search box, on any page
- **Objective:** Check the panel on several pages.
- **Preconditions:** Test catalog loaded.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Explore page and search | pikachu | Results appear in a panel under the search box |
| 2 | Open the Sets page and search | pikachu | Same |
| 3 | Open the sign-in page and search | pikachu | Same |

**Expected Result (overall):** The same panel works on every page that has the top bar.

---

## Not covered or unclear

- AC-2 gives no queries or catalog size; the spec fixes them as "50 or more queries on the imported catalog", used in TC-002.
- "Suggestion" on no results is worded in the spec as a tip plus a link to browse sets (analysis section 9); the link target page is still a placeholder.
- The card page link from a result is built in C-04 and not tested here.
- Skipped as follow-ups, not requirements: `search_performed` event, search rate limit, trending searches (analysis report).
- Prices are not shown in results (P-05), so no case checks them.
