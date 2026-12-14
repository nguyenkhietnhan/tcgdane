# SCRUM-54: Fetch the card once per request, not twice - Test Cases

- **Source:** specs/SCRUM-54-fetch-card-once-per-request/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-54)
- **Generated:** 2026-12-14
- **Total:** 5 test cases (P1: 1, P2: 2, P3: 2)
- **Labels:** automation: 3, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Tab title and page content show the same card | P1 | US1 scenario 2 | automation, regression |
| TC-002 | Unknown card id shows "not found" | P2 | US2 scenario 1 | automation, regression |
| TC-003 | Failed catalog read shows the error page and a generic title | P2 | US2 scenario 2 | none |
| TC-004 | Sealed product id shows "not found" | P3 | US2 scenario 1 | none |
| TC-005 | Bad card address shows "not found" | P3 | Edge case: bad card id | automation |

## Test cases

### TC-001: Tab title and page content show the same card

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: every step and result is visible in the browser with a fixed card; regression: the card page title and content are core behaviour that the shared read could break.
- **Regression folder:** regression/card-detail
- **Source:** US1 scenario 2 / AC-2 (the page title and content still show the same card)
- **Objective:** Verify that the tab title and the page body belong to the same card.
- **Preconditions:** A card exists in the catalog with a known id, name and set name.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page of that card as a signed-out visitor | /cards/<known id> | The page loads and shows the card's name |
| 2 | Read the browser tab title | N/A | The title contains the same card name and set name as the page |

**Expected Result (overall):** The title and the content show the same card.

---

### TC-002: Unknown card id shows "not found"

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: the result is the visible not-found page; regression: unchanged missing-card behaviour is the point of User Story 2.
- **Regression folder:** regression/card-detail
- **Source:** US2 scenario 1 (unknown id gives "not found")
- **Objective:** Verify an id that matches no card still shows "not found".
- **Preconditions:** No card has id 999999999.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page for an unknown id | /cards/999999999 | The "not found" page is shown |

**Expected Result (overall):** The visitor sees "not found", as before.

---

### TC-003: Failed catalog read shows the error page and a generic title

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a failing catalog read cannot be caused from the browser; regression: not labelled, because it cannot be run in the browser suite.
- **Source:** US2 scenario 2 (failed read gives the error page, title falls back)
- **Objective:** Verify that a failed read still shows the error page and a plain card title.
- **Preconditions:** A way to make the catalog read fail for one request (for example a stopped local database).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Make the catalog unreadable | N/A | N/A |
| 2 | Open the card page of an existing card | /cards/<known id> | The error page is shown |
| 3 | Read the browser tab title | N/A | The title is the generic card title, not a card name |

**Expected Result (overall):** The error page appears and the title falls back to the generic card title.

---

### TC-004: Sealed product id shows "not found"

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a sealed product in the catalog, which the test data does not state; regression: not labelled for the same reason.
- **Source:** US2 scenario 1 (sealed product gives "not found")
- **Objective:** Verify a sealed product id is not shown as a card.
- **Preconditions:** The catalog holds a sealed product with a known id.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page with the sealed product's id | /cards/<sealed product id> | The "not found" page is shown |

**Expected Result (overall):** A sealed product is not shown on the card page.

---

### TC-005: Bad card address shows "not found"

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: a fixed address and a visible result; regression: not labelled, it is a narrow edge case.
- **Source:** Edge case: a bad card id never reaches the catalog
- **Objective:** Verify an address that is not a plain whole number shows "not found".
- **Preconditions:** None.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the card page with a bad id | /cards/abc | The "not found" page is shown |

**Expected Result (overall):** A bad address shows "not found". (That no read is made is checked by the unit tests, not here.)

---

## Not covered or unclear

- AC-1 / US1 scenario 1, "one catalog query instead of two", and the edge cases "two different cards in the same request are read separately" and "a shared failed read fails for both": not visible in a browser, so they are covered by unit tests (Vitest) with a mocked client, not by manual cases.
- US1 scenario 3 (nothing kept between visits): it depends on changing catalog data between two visits and is a unit-level property of the cache; no manual case.
- AC-3 (unit tests, lint, type check pass): a build check run by CI, not a test case.
