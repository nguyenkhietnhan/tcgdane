# SCRUM-151: Count Google sign-ups - Test Cases

- **Source:** specs/SCRUM-151-google-sign-up-count/spec.md
- **Generated:** 2027-01-02
- **Total:** 5 test cases (P1: 2, P2: 2, P3: 1)
- **Labels:** automation: 1, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | New Google account records one sign_up | P1 | AC-1 | none |
| TC-002 | Existing account signing in with Google records none | P1 | AC-2 | none |
| TC-003 | Reload does not record again | P2 | AC-3 | automation |
| TC-004 | Cancelled or failed Google return records nothing | P2 | Edge case: cancelled or failed | none |
| TC-005 | Return address keeps its query and fragment | P3 | Edge case: existing query or fragment | none |

## Test cases

### TC-001: New Google account records one sign_up

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a real Google round trip; regression: same reason, covered by Vitest.
- **Source:** AC-1
- **Objective:** A new account is counted once.
- **Preconditions:** Google sign-in configured; analytics website ID set; no account for the Google address.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page and press Continue with Google | a new Google address | Google asks to choose the account |
| 2 | Choose the account | N/A | Signed in; one sign_up event sent with no name or address |

**Expected Result (overall):** Exactly one sign_up event.

### TC-002: Existing account signing in with Google records none

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a real Google round trip; regression: same reason, covered by Vitest.
- **Source:** AC-2
- **Objective:** A returning user is not counted.
- **Preconditions:** An account exists for the Google address.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press Continue with Google and choose the account | the existing address | Signed in; no sign_up event sent |

**Expected Result (overall):** No sign_up event.

### TC-003: Reload does not record again

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: the marker can be opened and the address read in a browser; regression: a measurement detail, covered by Vitest.
- **Source:** AC-3
- **Objective:** The marker is removed after the event.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page with the marker | /?signup=google | The page loads and the address becomes / |
| 2 | Reload | N/A | The address stays / |

**Expected Result (overall):** The marker is gone, so it cannot count twice.

### TC-004: Cancelled or failed Google return records nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs Google; regression: same reason.
- **Source:** Edge case: cancelled or failed return
- **Objective:** No count without a new account.
- **Preconditions:** Google sign-in configured.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press Continue with Google and cancel at Google | N/A | The sign-in page shows that Google sign-in did not work; no sign_up event |

**Expected Result (overall):** No sign_up event.

### TC-005: Return address keeps its query and fragment

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: the address with a query is only built inside a Google round trip; regression: covered by Vitest.
- **Source:** Edge case: existing query or fragment
- **Objective:** The collector lands where they wanted to.
- **Preconditions:** No account for the Google address.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up with Google from a link that returns to a page with a query | next=/explore?q=pikachu | Lands on /explore?q=pikachu without the marker |

**Expected Result (overall):** The address is the wanted one.

---

## Not covered or unclear

- A hand-typed marker adds one count: accepted behaviour, not a requirement to test.
- Without a website ID nothing is sent: existing SCRUM-147 behaviour.
