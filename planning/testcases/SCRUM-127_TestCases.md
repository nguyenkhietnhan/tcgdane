# SCRUM-127: Account deletion - Test Cases

- **Source:** specs/SCRUM-127-account-deletion/spec.md
- **Generated:** 2026-12-23
- **Total:** 9 test cases (P1: 5, P2: 1, P3: 3)
- **Labels:** automation: 6, regression: 4

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Delete the account with confirmation | P1 | US1 AC-2, FR-007 | automation, regression |
| TC-002 | Other collector is not affected | P1 | US1 AC-4, FR-006, FR-009 | automation, regression |
| TC-003 | Deletion refused without confirmation | P1 | US1 AC-3, FR-003 | automation, regression |
| TC-004 | Deleted email cannot sign in, can sign up again | P1 | US1 AC-6 | none |
| TC-005 | Signed-out visitor gets the sign-in prompt | P1 | US1 AC-5, FR-008 | automation, regression |
| TC-006 | Account menu leads to the page | P2 | US1 AC-1, FR-001 | automation |
| TC-007 | Other device is signed out | P3 | Edge case: second device | automation |
| TC-008 | Old reset link stops working | P3 | Edge case: reset link | none |
| TC-009 | Unverified signed-in account can be deleted | P3 | Edge case: unverified | none |

## Test cases

### TC-001: Delete the account with confirmation

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser actions with visible results; main flow or data safety rule
- **Regression folder:** regression/account
- **Source:** US1 AC-2, FR-007
- **Objective:** Verify: delete the account with confirmation.
- **Preconditions:** Signed in with a verified account that has at least one holding

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /account | N/A | Account page shows the email, what is removed and that it cannot be undone |
| 2 | Tick the confirmation | N/A | Box is ticked |
| 3 | Press Delete account | N/A | Home page says the account was deleted; the account menu offers Sign in |

**Expected Result (overall):** Home page says the account was deleted; the account menu offers Sign in.

### TC-002: Other collector is not affected

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser actions with visible results; main flow or data safety rule
- **Regression folder:** regression/account
- **Source:** US1 AC-4, FR-006, FR-009
- **Objective:** Verify: other collector is not affected.
- **Preconditions:** Two accounts A and B, both with holdings; B signed in on another browser

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete account A | N/A | A is signed out |
| 2 | Reload B's portfolio | N/A | B is still signed in and sees the same holdings |

**Expected Result (overall):** B is still signed in and sees the same holdings.

### TC-003: Deletion refused without confirmation

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser actions with visible results; main flow or data safety rule
- **Regression folder:** regression/account
- **Source:** US1 AC-3, FR-003
- **Objective:** Verify: deletion refused without confirmation.
- **Preconditions:** Signed in

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /account and press Delete account without ticking | N/A | A message asks to confirm; the account still exists and stays signed in |

**Expected Result (overall):** A message asks to confirm; the account still exists and stays signed in.

### TC-004: Deleted email cannot sign in, can sign up again

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs a real mailbox; not in the regression set
- **Source:** US1 AC-6
- **Objective:** Verify: deleted email cannot sign in, can sign up again.
- **Preconditions:** An account just deleted

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in with its email and password | old password | Sign-in is refused |
| 2 | Sign up with the same email | new password | A verification email is sent; after verifying, the portfolio is empty |

**Expected Result (overall):** A verification email is sent; after verifying, the portfolio is empty.

### TC-005: Signed-out visitor gets the sign-in prompt

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser actions with visible results; main flow or data safety rule
- **Regression folder:** regression/account
- **Source:** US1 AC-5, FR-008
- **Objective:** Verify: signed-out visitor gets the sign-in prompt.
- **Preconditions:** Not signed in

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /account | N/A | A sign-in prompt; no delete button |

**Expected Result (overall):** A sign-in prompt; no delete button.

### TC-006: Account menu leads to the page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser actions with visible results; not in the regression set
- **Source:** US1 AC-1, FR-001
- **Objective:** Verify: account menu leads to the page.
- **Preconditions:** Signed in

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the account menu | N/A | It offers Delete account |
| 2 | Choose it | N/A | /account opens with heading Account |

**Expected Result (overall):** /account opens with heading Account.

### TC-007: Other device is signed out

- **Priority:** P3
- **Labels:** automation
- **Label reason:** browser actions with visible results; not in the regression set
- **Source:** Edge case: second device
- **Objective:** Verify: other device is signed out.
- **Preconditions:** Same account signed in on two browsers

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete the account on browser 1 | N/A | Signed out |
| 2 | Open /portfolio on browser 2 | N/A | Treated as signed out |

**Expected Result (overall):** Treated as signed out.

### TC-008: Old reset link stops working

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs a real mailbox; not in the regression set
- **Source:** Edge case: reset link
- **Objective:** Verify: old reset link stops working.
- **Preconditions:** A reset link requested before the deletion

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete the account | N/A | Deleted |
| 2 | Open the reset link | N/A | The link is reported as no longer valid |

**Expected Result (overall):** The link is reported as no longer valid.

### TC-009: Unverified signed-in account can be deleted

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs a real mailbox; not in the regression set
- **Source:** Edge case: unverified
- **Objective:** Verify: unverified signed-in account can be deleted.
- **Preconditions:** A signed-in account whose email is not verified

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Delete it from /account | N/A | Deleted and signed out |

**Expected Result (overall):** Deleted and signed out.

---

## Not covered or unclear

- The deletion failing (edge case 1): the browser cannot force it; covered by unit tests.
