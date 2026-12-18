# SCRUM-87: Delete a portfolio only with the holding count the collector confirmed - Test Cases

- **Source:** specs/SCRUM-87-delete-portfolio-atomic/spec.md
- **Generated:** 2026-12-18
- **Total:** 12 test cases (P1: 6, P2: 4, P3: 2)
- **Labels:** automation: 6, regression: 4

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Holding saved after the page loaded stops the delete and asks | P1 | US1-AS1 | automation, regression |
| TC-002 | Holding added while confirming asks again with the new count | P1 | US1-AS2 | automation, regression |
| TC-003 | A save that completes first is counted by a running delete | P1 | US1-AS3 | none |
| TC-004 | A save that arrives while the delete runs is refused | P1 | US1-AS4 | none |
| TC-005 | Confirmed delete removes the portfolio and its holdings | P1 | US2-AS2 | automation, regression |
| TC-006 | The default portfolio cannot be deleted by a direct request | P1 | US2-AS3 | none |
| TC-007 | Empty portfolio is removed without a confirmation | P2 | US2-AS1 | automation, regression |
| TC-008 | Deleting a portfolio that is already gone says so | P2 | US2-AS4 | automation |
| TC-009 | Unverified collector cannot delete | P2 | US2-AS5 | none |
| TC-010 | Failed delete removes nothing and says so | P2 | Edge case: service error | none |
| TC-011 | Signed-out delete goes to sign-in | P3 | Edge case: signed out | automation |
| TC-012 | Delete still works without the new database change | P3 | Edge case: change not applied | none |

## Test cases

### TC-001: Holding saved after the page loaded stops the delete and asks

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: the dialog and list are visible in the browser, the holding can be seeded through the data API; regression: data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US1-AS1
- **Objective:** A holding the collector has not seen is never deleted without asking.
- **Preconditions:** Signed-in verified collector on the portfolio page with an empty non-default portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save a holding into that portfolio from elsewhere | 1 holding | N/A |
| 2 | Choose "Delete" on the portfolio | N/A | A confirmation names the portfolio and 1 holding |
| 3 | Reload the page | N/A | The portfolio is still listed with 1 holding |

**Expected Result (overall):** Nothing is removed and the collector is asked about 1 holding.

### TC-002: Holding added while confirming asks again with the new count

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: visible dialog text; regression: data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US1-AS2
- **Objective:** A confirmation covers only the number it showed.
- **Preconditions:** Signed-in verified collector with a non-default portfolio holding 1 holding, confirmation for 1 holding open.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Save a second holding from elsewhere | 1 holding | N/A |
| 2 | Choose "Delete portfolio" | N/A | The confirmation now names 2 holdings; the portfolio stays |
| 3 | Choose "Delete portfolio" again | N/A | The portfolio is removed |

**Expected Result (overall):** The stale confirmation does not delete; the current one does.

### TC-003: A save that completes first is counted by a running delete

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs two controlled database transactions, not a browser; regression: not labelled, checked at database level.
- **Source:** US1-AS3
- **Objective:** A holding being saved or moved in during a delete is counted.
- **Preconditions:** Empty non-default portfolio; two database sessions.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Session A saves (or moves) a holding into the portfolio without committing | 1 holding | N/A |
| 2 | Session B deletes with 0 confirmed | N/A | The delete waits |
| 3 | Session A commits | N/A | Session B answers 1 holding and removes nothing |

**Expected Result (overall):** Portfolio and holding both remain.

### TC-004: A save that arrives while the delete runs is refused

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs two controlled database transactions; regression: not labelled, checked at database level.
- **Source:** US1-AS4
- **Objective:** No saved holding disappears when the delete goes first.
- **Preconditions:** Empty non-default portfolio; two database sessions.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Session A deletes with 0 confirmed without committing | N/A | N/A |
| 2 | Session B saves a holding into the portfolio | 1 holding | The save waits |
| 3 | Session A commits | N/A | Session B's save is refused |

**Expected Result (overall):** The portfolio is gone and no holding was accepted.

### TC-005: Confirmed delete removes the portfolio and its holdings

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: list change visible; regression: main delete flow.
- **Regression folder:** regression/portfolio
- **Source:** US2-AS2
- **Objective:** A delete the collector confirmed goes through, also when fewer holdings remain.
- **Preconditions:** Signed-in verified collector with a non-default portfolio holding 2 holdings.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Delete" | N/A | A confirmation names 2 holdings |
| 2 | Remove one holding from elsewhere | 1 holding | N/A |
| 3 | Choose "Delete portfolio" | N/A | The portfolio leaves the list |

**Expected Result (overall):** The portfolio and its holdings are removed.

### TC-006: The default portfolio cannot be deleted by a direct request

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: the page offers no control, so there is no browser step; regression: not labelled, checked at database level.
- **Source:** US2-AS3
- **Objective:** The default survives a direct delete.
- **Preconditions:** Verified collector with a default portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Request deletion of the default portfolio directly | Default portfolio id | It is refused and the portfolio stays |

**Expected Result (overall):** The default portfolio remains.

### TC-007: Empty portfolio is removed without a confirmation

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible list change; regression: main delete flow.
- **Regression folder:** regression/portfolio
- **Source:** US2-AS1
- **Objective:** An empty portfolio is deleted at once.
- **Preconditions:** Signed-in verified collector with an empty non-default portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Delete" | N/A | The portfolio leaves the list and no confirmation appears |

**Expected Result (overall):** The empty portfolio is removed directly.

### TC-008: Deleting a portfolio that is already gone says so

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible message; regression: not labelled, SCRUM-30 already covers this flow.
- **Source:** US2-AS4
- **Objective:** A stale page gets a clear message.
- **Preconditions:** Signed-in verified collector with a non-default portfolio shown on the page.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete the portfolio from elsewhere | N/A | N/A |
| 2 | Choose "Delete" on the page | N/A | "That portfolio no longer exists." and the portfolio leaves the list |

**Expected Result (overall):** The message is shown and nothing else changes.

### TC-009: Unverified collector cannot delete

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: an unverified account cannot sign in through the browser; regression: not labelled, checked at database level.
- **Source:** US2-AS5
- **Objective:** Saving needs a verified email.
- **Preconditions:** Signed-in collector with an unverified email and a non-default portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete the portfolio | N/A | "Your change was not saved. Please try again." and the portfolio stays |

**Expected Result (overall):** Nothing changes.

### TC-010: Failed delete removes nothing and says so

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: the browser cannot break the server's database call; regression: not labelled.
- **Source:** Edge case: service error
- **Objective:** A service failure is reported.
- **Preconditions:** The delete request to the database fails.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete a portfolio | N/A | "Your change was not saved. Please try again." |

**Expected Result (overall):** Nothing is removed.

### TC-011: Signed-out delete goes to sign-in

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: redirect visible; regression: not labelled, shared by every portfolio change.
- **Source:** Edge case: signed out
- **Objective:** A signed-out caller cannot delete.
- **Preconditions:** Portfolio page open with a non-default portfolio.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Remove the session (clear cookies) | N/A | N/A |
| 2 | Choose "Delete" | N/A | The sign-in page opens with a return to the portfolio page |

**Expected Result (overall):** The collector is sent to sign in.

### TC-012: Delete still works without the new database change

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a database without the change; regression: not labelled, temporary until the change is applied.
- **Source:** Edge case: change not applied
- **Objective:** Deploying the app first does not break deleting.
- **Preconditions:** A database without the new change.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete an empty portfolio | N/A | It is removed |
| 2 | Delete a portfolio with a holding | N/A | A confirmation is shown first |

**Expected Result (overall):** Behaviour matches SCRUM-30.

---

## Not covered or unclear

- Edge case "a negative, missing or non-whole confirmed count counts as 0": only reachable by calling the server action or database directly; covered by unit and database tests, not a manual UI case.
