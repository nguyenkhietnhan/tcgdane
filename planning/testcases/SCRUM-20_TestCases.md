# SCRUM-20: A-03 Guest browsing with sign-in prompt - Test Cases

- **Source:** specs/SCRUM-20-guest-browsing-sign-in-prompt/spec.md (Jira https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-20)
- **Generated:** 2026-12-14
- **Total:** 13 test cases (P1: 4, P2: 4, P3: 5)
- **Labels:** automation: 12, regression: 7

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Guest opens home, Explore and Sets without a sign-in redirect | P1 | US1 scenario 1 | automation, regression |
| TC-002 | Guest searches and sees results | P1 | US1 scenario 2 | automation, regression |
| TC-003 | Guest opening the portfolio sees a sign-in prompt | P1 | US2 scenario 1 | automation, regression |
| TC-004 | Guest signs in from the prompt and returns to the page | P1 | US3 scenario 1 | automation, regression |
| TC-005 | Signed-in user sees no prompt on the portfolio | P2 | US2 scenario 2 | automation, regression |
| TC-006 | Signed-in user opening sign-in with a valid return path is sent there | P2 | US3 scenario 3 | automation, regression |
| TC-007 | Invalid return paths are ignored | P2 | US3 scenario 4 | automation, regression |
| TC-008 | Sign-up from the prompt keeps the return path through verification | P2 | US3 scenario 2 | none |
| TC-009 | Missing, empty or too long return path uses the default page | P3 | Edge case: return path missing, empty or too long | automation |
| TC-010 | Return path to a missing page shows the not-found page | P3 | Edge case: return path points to a missing page | automation |
| TC-011 | Wrong password keeps the return path | P3 | Edge case: wrong password | automation |
| TC-012 | Return path kept when switching between sign-in, sign-up and password reset | P3 | Edge case: switching pages | automation |
| TC-013 | Signed-in user opening sign-in without a return path goes to the portfolio | P3 | Edge case: no return path | automation |

## Test cases

### TC-001: Guest opens home, Explore and Sets without a sign-in redirect

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser-only, no data needed
- **Regression folder:** regression/guest-access
- **Source:** US1 scenario 1
- **Objective:** Pages load for a signed-out visitor.
- **Preconditions:** No session (fresh browser).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open / | N/A | Home page loads; URL stays / |
| 2 | Open /explore | N/A | Explore page loads; URL stays /explore |
| 3 | Open /sets | N/A | Sets page loads; URL stays /sets |

**Expected Result (overall):** All three pages load with no redirect to sign-in.

---

### TC-002: Guest searches and sees results

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser-only; stable core flow
- **Regression folder:** regression/search
- **Source:** US1 scenario 2
- **Objective:** Search works signed out.
- **Preconditions:** No session; catalog imported.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open / | N/A | Page loads |
| 2 | Type a card name into the top bar search box | pikachu | Matching results appear without sign-in |

**Expected Result (overall):** Results appear exactly as they would for a signed-in user.

---

### TC-003: Guest opening the portfolio sees a sign-in prompt

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser-only; access rule
- **Regression folder:** regression/guest-access
- **Source:** US2 scenario 1
- **Objective:** A signed-out visitor cannot use the portfolio and is invited to sign in.
- **Preconditions:** No session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio | N/A | A page-level sign-in prompt is shown; the top bar is still visible |
| 2 | Read the links in the prompt | N/A | A sign in link and a sign up link are present, both carrying /portfolio as the return path |

**Expected Result (overall):** Prompt shown instead of the portfolio, with return-path links.

---

### TC-004: Guest signs in from the prompt and returns to the page

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** Browser-only with a verified test account; main flow
- **Regression folder:** regression/sign-in
- **Source:** US3 scenario 1
- **Objective:** The user lands back where they were.
- **Preconditions:** A verified account exists; no session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio | N/A | Prompt shown |
| 2 | Press Sign in | N/A | Sign-in page opens with the return path kept |
| 3 | Enter the account's email and password and submit | Verified test account | User lands on /portfolio |

**Expected Result (overall):** The user ends on the page they came from.

---

### TC-005: Signed-in user sees no prompt on the portfolio

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Browser-only; access rule
- **Regression folder:** regression/guest-access
- **Source:** US2 scenario 2
- **Objective:** The prompt is only for guests.
- **Preconditions:** A verified account is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio | N/A | Portfolio page shows; no sign-in prompt |

**Expected Result (overall):** No prompt for a signed-in user.

---

### TC-006: Signed-in user opening sign-in with a valid return path is sent there

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Browser-only; redirect rule
- **Regression folder:** regression/sign-in
- **Source:** US3 scenario 3
- **Objective:** A signed-in user follows a valid return path.
- **Preconditions:** A verified account is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in?next=/explore | N/A | User is sent to /explore |

**Expected Result (overall):** User lands on /explore.

---

### TC-007: Invalid return paths are ignored

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** Browser-only; security rule
- **Regression folder:** regression/sign-in
- **Source:** US3 scenario 4
- **Objective:** No open redirect.
- **Preconditions:** A verified account exists; no session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in?next=https://example.com and sign in | Verified test account | User lands on the default page (/portfolio), not on another site |
| 2 | Repeat with next=//example.com | N/A | Default page |
| 3 | Repeat with a path containing a backslash, /\example.com | N/A | Default page |

**Expected Result (overall):** Every invalid return path leads to the default page.

---

### TC-008: Sign-up from the prompt keeps the return path through verification

- **Priority:** P2
- **Labels:** none
- **Label reason:** Needs the email link from a real inbox, which a Playwright test cannot read; regression withheld to match
- **Source:** US3 scenario 2
- **Objective:** Verification lands on the original page in the same browser.
- **Preconditions:** No account for the test email.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio and press Sign up | N/A | Sign-up page opens with the return path kept |
| 2 | Sign up with a new email | new example.com address | Check-your-email message is shown |
| 3 | Open the verification link from the email in the same browser | Link from the email | User lands on /portfolio |
| 4 | Repeat, opening the link in another browser | Link from the email | User lands on the default page |

**Expected Result (overall):** Same browser returns to /portfolio; another browser lands on the default page.

---

### TC-009: Missing, empty or too long return path uses the default page

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Browser-only; edge case; one-off check
- **Source:** Edge case: return path missing, empty or too long
- **Objective:** Default landing page is used.
- **Preconditions:** A verified account exists; no session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in and sign in | Verified test account | User lands on /portfolio |
| 2 | Open /sign-in?next= and sign in | Empty value | User lands on /portfolio |
| 3 | Open /sign-in?next=/ followed by 2000 characters and sign in | Very long value | User lands on /portfolio |

**Expected Result (overall):** Default page in all three cases.

---

### TC-010: Return path to a missing page shows the not-found page

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Browser-only; edge case
- **Source:** Edge case: return path points to a missing page
- **Objective:** Not-found page is shown.
- **Preconditions:** A verified account exists; no session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in?next=/does-not-exist and sign in | Verified test account | The normal not-found page is shown |

**Expected Result (overall):** Not-found page, not an error.

---

### TC-011: Wrong password keeps the return path

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Browser-only; edge case
- **Source:** Edge case: wrong password
- **Objective:** Return path survives a failed attempt.
- **Preconditions:** A verified account exists; no session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio and press Sign in | N/A | Sign-in page opens |
| 2 | Submit a wrong password | Verified email, wrong password | Error is shown |
| 3 | Submit the correct password | Correct password | User lands on /portfolio |

**Expected Result (overall):** User lands on /portfolio after the retry.

---

### TC-012: Return path kept when switching between sign-in, sign-up and password reset

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Browser-only; edge case
- **Source:** Edge case: switching pages
- **Objective:** Return path is carried by the links.
- **Preconditions:** No session.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in?next=/portfolio | N/A | Sign-in page opens |
| 2 | Follow the link to sign-up | N/A | Sign-up page shows the return path in the address |
| 3 | Go back and follow the forgot-password link | N/A | The forgot-password page keeps the return path in its address |

**Expected Result (overall):** Return path is present after each switch.

---

### TC-013: Signed-in user opening sign-in without a return path goes to the portfolio

- **Priority:** P3
- **Labels:** automation
- **Label reason:** Browser-only; unchanged behaviour
- **Source:** Edge case: no return path
- **Objective:** Unchanged behaviour.
- **Preconditions:** A verified account is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in | N/A | User is sent to /portfolio |

**Expected Result (overall):** User lands on /portfolio.

---

## Not covered or unclear

- US1 scenario 3 (prices shown signed out): no price display exists yet (P-04); nothing to test in this ticket.
- US2 scenario 3 (add and watch reuse the prompt): those actions arrive with H-02 and H-09; tested there.
- FR-002 (public data readable by anon): covered by existing pgTAP access tests, not a browser test.
- Return-path cookie lifetime of one hour: not checked in a browser test.
