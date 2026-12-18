# SCRUM-30: H-01 Portfolio CRUD - Test Cases

- **Source:** specs/SCRUM-30-portfolio-crud/spec.md
- **Generated:** 2026-12-18
- **Total:** 24 test cases (P1: 11, P2: 6, P3: 7)
- **Labels:** automation: 21, regression: 11

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | New account sees Main marked Default | P1 | US1-AC1 | automation, regression |
| TC-002 | Create a portfolio | P1 | US1-AC2 | automation, regression |
| TC-003 | Rename a portfolio and keep the name after reload | P1 | US2-AC1 | automation, regression |
| TC-004 | Delete an empty portfolio without a question | P1 | US3-AC1 | automation, regression |
| TC-005 | Deleting a non-empty portfolio asks first | P1 | US3-AC2 | automation, regression |
| TC-006 | Confirming removes the portfolio | P1 | US3-AC3 | automation, regression |
| TC-007 | Cancelling the confirmation removes nothing | P1 | US3-AC4 | automation, regression |
| TC-008 | Default portfolio offers no Delete | P1 | US3-AC5 | automation, regression |
| TC-009 | Direct delete of the default is refused | P1 | US3-AC6 | regression |
| TC-010 | Signed-out visitor sees the sign-in prompt | P1 | US1-AC6 | automation |
| TC-011 | Another collector’s portfolios are not shown | P1 | Edge case: another collector | automation, regression |
| TC-012 | Blank name is refused | P2 | US1-AC3 | automation |
| TC-013 | Too long name is refused and kept | P2 | US1-AC4 | automation |
| TC-014 | Rename the default portfolio | P2 | US2-AC2 | automation, regression |
| TC-015 | Invalid rename keeps the old name | P2 | US2-AC3 | automation |
| TC-016 | Failed save shows an error and keeps the text | P2 | Edge case: saving fails | none |
| TC-017 | Failed read shows an error, not an empty list | P2 | Edge case: reading fails | none |
| TC-018 | Duplicate names are allowed | P3 | US1-AC5 | automation |
| TC-019 | Cancel a rename | P3 | US2-AC4 | automation |
| TC-020 | Portfolio deleted elsewhere | P3 | Edge case: deleted elsewhere | automation |
| TC-021 | Holding added after the page loaded | P3 | Edge case: looked empty | automation |
| TC-022 | A second portfolio named Main can be deleted | P3 | Edge case: second Main | automation |
| TC-023 | Account with no portfolio | P3 | Edge case: no portfolio | automation |
| TC-024 | Many portfolios are all listed | P3 | Edge case: very many; SC-004 | automation |

## Test cases

### TC-001: New account sees Main marked Default

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US1-AC1
- **Objective:** A new account has one default portfolio.
- **Preconditions:** New verified account, signed in

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | /portfolio | The heading "Portfolios" is shown |
| 2 | Read the list | N/A | One portfolio, "Main", marked "Default" |

**Expected Result (overall):** A new account has one default portfolio.

### TC-002: Create a portfolio

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US1-AC2
- **Objective:** A named portfolio can be created.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter a name | Binder | N/A |
| 2 | Choose "Create portfolio" | N/A | "Binder" is listed beside "Main"; the name field is empty |

**Expected Result (overall):** A named portfolio can be created.

### TC-003: Rename a portfolio and keep the name after reload

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US2-AC1
- **Objective:** A rename is saved.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; a portfolio "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Rename" on Binder | N/A | A name field is shown |
| 2 | Enter the new name and save | For sale | The list shows "For sale" |
| 3 | Reload the page | N/A | "For sale" is still listed |

**Expected Result (overall):** A rename is saved.

### TC-004: Delete an empty portfolio without a question

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC1
- **Objective:** An empty portfolio is deleted at once.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; an empty portfolio "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Delete" on Binder | N/A | Binder is removed and no confirmation is shown |

**Expected Result (overall):** An empty portfolio is deleted at once.

### TC-005: Deleting a non-empty portfolio asks first

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC2
- **Objective:** A confirmation protects holdings.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; "Binder" holds one prepared holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Delete" on Binder | N/A | A confirmation names Binder and the number of holdings (1); Binder is still listed |

**Expected Result (overall):** A confirmation protects holdings.

### TC-006: Confirming removes the portfolio

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC3
- **Objective:** Confirmed deletion removes it.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; the confirmation for a non-empty "Binder" is shown

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Delete portfolio" | N/A | Binder is removed |
| 2 | Reload the page | N/A | Binder is not listed |

**Expected Result (overall):** Confirmed deletion removes it.

### TC-007: Cancelling the confirmation removes nothing

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC4
- **Objective:** Cancel is safe.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; the confirmation for a non-empty "Binder" is shown

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Cancel" | N/A | The confirmation closes; Binder is still listed with its holding |

**Expected Result (overall):** Cancel is safe.

### TC-008: Default portfolio offers no Delete

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC5
- **Objective:** The default cannot be deleted from the page.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Look at the actions of "Main" | N/A | There is "Rename" and no "Delete" |

**Expected Result (overall):** The default cannot be deleted from the page.

### TC-009: Direct delete of the default is refused

- **Priority:** P1
- **Labels:** regression
- **Label reason:** not automation: a direct request, covered by database tests; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US3-AC6
- **Objective:** The default survives a direct request.
- **Preconditions:** A verified account with its default portfolio

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a delete for the default portfolio as that collector, without the page | N/A | Nothing is deleted |
| 2 | Read the portfolios | N/A | The default portfolio is still there |

**Expected Result (overall):** The default survives a direct request.

### TC-010: Signed-out visitor sees the sign-in prompt

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour (guest access is already in the suite).
- **Source:** US1-AC6
- **Objective:** No portfolio is shown to a visitor.
- **Preconditions:** Signed out

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | /portfolio | "Sign in to continue" is shown and no portfolio |

**Expected Result (overall):** No portfolio is shown to a visitor.

### TC-011: Another collector’s portfolios are not shown

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** Edge case: another collector
- **Objective:** Portfolios are private.
- **Preconditions:** Two verified accounts; account A has a portfolio "Secret"

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in as account B and open Portfolio | N/A | "Secret" is not listed |

**Expected Result (overall):** Portfolios are private.

### TC-012: Blank name is refused

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** US1-AC3
- **Objective:** A blank name creates nothing.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit a name of only spaces | "   " | "Enter a name." is shown and nothing is created |

**Expected Result (overall):** A blank name creates nothing.

### TC-013: Too long name is refused and kept

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** US1-AC4
- **Objective:** Names over 100 characters are refused.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit a long name | 101 characters | "Use at most 100 characters." is shown, nothing is created, the typed name is kept |

**Expected Result (overall):** Names over 100 characters are refused.

### TC-014: Rename the default portfolio

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: Every step is a browser action with visible text or state.; regression: main flow, access or data-loss rule.
- **Regression folder:** regression/portfolio
- **Source:** US2-AC2
- **Objective:** The default keeps its protection when renamed.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Rename "Main" | Vault | It shows "Vault", still marked "Default" |
| 2 | Look at its actions | N/A | No "Delete" |

**Expected Result (overall):** The default keeps its protection when renamed.

### TC-015: Invalid rename keeps the old name

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** US2-AC3
- **Objective:** Rename uses the same name rules.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Rename Binder to a blank name | "   " | "Enter a name." is shown |
| 2 | Reload the page | N/A | The name is still "Binder" |

**Expected Result (overall):** Rename uses the same name rules.

### TC-016: Failed save shows an error and keeps the text

- **Priority:** P2
- **Labels:** none
- **Label reason:** not automation: the browser cannot make the system fail; no regression: validation or edge behaviour.
- **Source:** Edge case: saving fails
- **Objective:** A failed save is not silent.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; saving is made to fail

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Create a portfolio | Binder | A message says the change was not saved; "Binder" is still in the field |

**Expected Result (overall):** A failed save is not silent.

### TC-017: Failed read shows an error, not an empty list

- **Priority:** P2
- **Labels:** none
- **Label reason:** not automation: the browser cannot make the system fail; no regression: validation or edge behaviour.
- **Source:** Edge case: reading fails
- **Objective:** A failed read is visible.
- **Preconditions:** Signed in; reading the list is made to fail

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | An error with a way to try again is shown |

**Expected Result (overall):** A failed read is visible.

### TC-018: Duplicate names are allowed

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** US1-AC5
- **Objective:** Two portfolios may share a name.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Create another portfolio | Binder | Two "Binder" portfolios are listed |

**Expected Result (overall):** Two portfolios may share a name.

### TC-019: Cancel a rename

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** US2-AC4
- **Objective:** Cancel changes nothing.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Choose "Rename", type a new name, choose "Cancel" | For sale | The name is still "Binder" |

**Expected Result (overall):** Cancel changes nothing.

### TC-020: Portfolio deleted elsewhere

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** Edge case: deleted elsewhere
- **Objective:** A stale page reports the loss.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page in two tabs; "Binder" exists

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete Binder in the second tab | N/A | Binder is removed there |
| 2 | Rename Binder in the first tab | For sale | "That portfolio no longer exists." is shown and Binder leaves the list |

**Expected Result (overall):** A stale page reports the loss.

### TC-021: Holding added after the page loaded

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** Edge case: looked empty
- **Objective:** Deletion still asks.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page; an empty "Binder" is shown

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Add a prepared holding to Binder outside the page | 1 holding | N/A |
| 2 | Choose "Delete" on Binder | N/A | The confirmation is shown and nothing is deleted |

**Expected Result (overall):** Deletion still asks.

### TC-022: A second portfolio named Main can be deleted

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** Edge case: second Main
- **Objective:** Protection does not follow the name.
- **Preconditions:** Signed in with a new verified account; on the Portfolio page

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Create a portfolio | Main | Two "Main" are listed, one marked "Default" |
| 2 | Delete the one without "Default" | N/A | It is removed; the default stays |

**Expected Result (overall):** Protection does not follow the name.

### TC-023: Account with no portfolio

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** Edge case: no portfolio
- **Objective:** An empty list still allows creating.
- **Preconditions:** Verified account whose portfolios were removed by test setup

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | An empty list with the create form is shown |
| 2 | Create a portfolio | Binder | "Binder" is listed |

**Expected Result (overall):** An empty list still allows creating.

### TC-024: Many portfolios are all listed

- **Priority:** P3
- **Labels:** automation
- **Label reason:** automation: Every step is a browser action with visible text or state.; no regression: validation or edge behaviour.
- **Source:** Edge case: very many; SC-004
- **Objective:** Nothing is left out.
- **Preconditions:** Verified account with 50 prepared portfolios besides Main

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the Portfolio page | N/A | All 51 portfolios are listed |

**Expected Result (overall):** Nothing is left out.

---

## Not covered or unclear

- FR-009 (account deletion removes the default) and FR-010/FR-014 (marking existing accounts, database without the change): database and unit tests, not browser cases.
- SC-001 (create in under 15 seconds): a timing outcome, not scripted.
