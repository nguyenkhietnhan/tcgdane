# SCRUM-51: Show the set name in the browser tab title - Test Cases

- **Source:** specs/SCRUM-51-set-name-in-tab-title/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-51)
- **Generated:** 2026-12-14
- **Total:** 6 test cases (P1: 2, P2: 2, P3: 2)
- **Labels:** automation: 5, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Set page title shows the set name | P1 | AC-1, US1 scenario 1 | automation, regression |
| TC-002 | Unknown set code shows not-found page and plain title | P1 | AC-2, US2 scenario 1 | automation, regression |
| TC-003 | Two different sets have different titles | P2 | US1 scenario 2 | automation |
| TC-004 | Failed set lookup falls back to the plain title | P2 | US2 scenario 2 | none |
| TC-005 | Title is the same on every page of a set | P3 | US1 scenario 3, Edge case: page number | automation |
| TC-006 | Set name with special characters is shown as written | P3 | Edge case: special characters | automation |

## Test cases

### TC-001: Set page title shows the set name

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: opens a page and reads the tab title, fixed data; regression: the main flow of the ticket, a later change to the set page could break it.
- **Regression folder:** regression/sets
- **Source:** AC-1 (title of `/sets/<code>` for an existing set is "<Set name> | TCG Dane")
- **Objective:** The tab title of an existing set is its name followed by the site name.
- **Preconditions:** A set named "Scarlet Test" with at least one card exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page of the set | `/sets/<code>` | The set page loads |
| 2 | Read the page title | N/A | The title is "Scarlet Test \| TCG Dane" |

**Expected Result (overall):** The title is "<Set name> | TCG Dane".

---

### TC-002: Unknown set code shows not-found page and plain title

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: a URL, visible not-found page and title; regression: guards that the title lookup does not break the not-found page.
- **Regression folder:** regression/sets
- **Source:** AC-2 (an unknown code still shows the not-found page and does not break the page)
- **Objective:** An unknown code keeps the not-found page and the plain title.
- **Preconditions:** No set has the code `no-such-set`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page with an unknown code | `/sets/no-such-set` | The not-found page is shown |
| 2 | Read the page title | N/A | The title is "Set \| TCG Dane" |

**Expected Result (overall):** Not-found page, no error, title "Set | TCG Dane".

---

### TC-003: Two different sets have different titles

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: two page loads and two title reads; regression withheld: covered by TC-001.
- **Source:** User Story 1, scenario 2
- **Objective:** Set tabs can be told apart.
- **Preconditions:** Two sets with different names, "Alpha Test" and "Beta Test", exist.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the first set page | `/sets/<code of Alpha Test>` | Title is "Alpha Test \| TCG Dane" |
| 2 | Open the second set page | `/sets/<code of Beta Test>` | Title is "Beta Test \| TCG Dane" |

**Expected Result (overall):** The two titles differ.

---

### TC-004: Failed set lookup falls back to the plain title

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs the set lookup to fail, which the browser cannot cause; covered by a Vitest test. regression: the failure case is covered by that unit test.
- **Source:** User Story 2, scenario 2
- **Objective:** A failing lookup gives the plain title and does not add an error of its own.
- **Preconditions:** The set lookup is made to fail (for example the database is unreachable).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Work out the title for a set page | any code | The title is "Set \| TCG Dane" |
| 2 | Open the set page | any code | The page shows its usual error handling |

**Expected Result (overall):** Plain title, usual error handling, no extra error from the title.

---

### TC-005: Title is the same on every page of a set

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: page navigation and title reads; regression withheld: minor behaviour.
- **Source:** User Story 1, scenario 3; Edge case: page number does not change the title
- **Objective:** The page number does not change the title.
- **Preconditions:** A set "Paged Test" with more than 24 cards exists, so it has a second page.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the first page of the set | `/sets/<code>` | Title is "Paged Test \| TCG Dane" |
| 2 | Open the second page | `/sets/<code>?page=2` | Title is "Paged Test \| TCG Dane" |

**Expected Result (overall):** Both pages have the same title.

---

### TC-006: Set name with special characters is shown as written

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: fixed name, visible title; regression withheld: edge detail.
- **Source:** Edge case: set names with special characters (such as "&") are shown as written
- **Objective:** A name with "&" appears unchanged in the title.
- **Preconditions:** A set named "Scarlet & Violet Test" exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the set page | `/sets/<code>` | The set page loads |
| 2 | Read the page title | N/A | The title is "Scarlet & Violet Test \| TCG Dane" |

**Expected Result (overall):** The name is shown as written, not escaped.

---

## Not covered or unclear

- Spec assumptions (second read of the set, no description or social tags) are out of scope and have no cases.
