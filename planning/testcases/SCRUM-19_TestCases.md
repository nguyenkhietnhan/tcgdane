# SCRUM-19: Sign-in, sign-out, password reset - Test Cases

- **Source:** specs/SCRUM-19-sign-in-sign-out-password-reset/spec.md (section "User Scenarios & Testing")
- **Generated:** 2026-12-14
- **Total:** 20 test cases (P1: 7, P2: 9, P3: 4)
- **Labels:** automation: 4, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign in with correct credentials | P1 | US1-AC1 | regression |
| TC-002 | Wrong password shows one clear error | P1 | US1-AC2 | regression |
| TC-003 | Unverified account is not signed in and can resend the email | P1 | US1-AC4 | regression |
| TC-004 | Session persists across page reloads | P1 | US2-AC1 | regression |
| TC-005 | Sign out from the account menu | P1 | US3-AC1 | regression |
| TC-006 | Request a reset link and set a new password | P1 | US4-AC1, US4-AC2, US4-AC3, US4-AC7 | regression |
| TC-007 | Expired or already used reset link shows a clear message | P1 | US4-AC5 | regression |
| TC-008 | Unknown email shows the same error as a wrong password | P2 | US1-AC3 | automation |
| TC-009 | Empty or badly formed sign-in fields show field errors | P2 | US1-AC5 | automation |
| TC-010 | Sign-in with the service unreachable shows a retryable error | P2 | US1-AC6 | none |
| TC-011 | Signed-in user opening sign-in is sent to the portfolio page | P2 | US1-AC7 | none |
| TC-012 | Session persists after closing and reopening the browser | P2 | US2-AC2 | none |
| TC-013 | Ended or expired session is treated as signed out without an error | P2 | US2-AC3 | none |
| TC-014 | Reset request for an unknown email gets the same neutral message | P2 | US4-AC1 | automation |
| TC-015 | Weak new password is rejected and the link stays valid | P2 | US4-AC4 | none |
| TC-016 | Second reset request within a minute shows a wait message | P2 | US4-AC6 | none |
| TC-017 | Back button after sign-out shows no private data | P3 | US3-AC2 | none |
| TC-018 | Sign-in item in the top bar for a signed-out visitor | P3 | FR-008 (US1 main flow) | automation, regression |
| TC-019 | Reset link opened while another user is signed in | P3 | Edge case: another user signed in | none |
| TC-020 | Reset link opened in a different browser | P3 | Edge case: different browser | none |

## Test cases

### TC-001: Sign in with correct credentials

- **Priority:** P1 (main flow of User Story 1)
- **Labels:** regression
- **Label reason:** automation: needs a verified account, and verifying needs a real inbox. regression: the main flow every release must keep.
- **Regression folder:** regression/sign-in
- **Source:** US1-AC1 (verified account, correct email and password: lands on the portfolio page, signed in)
- **Objective:** Verify that a user with a verified account can sign in and reach the portfolio page.
- **Preconditions:** A verified account exists, for example `verified.user@example.com`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The sign-in form is shown |
| 2 | Enter the email | `verified.user@example.com` | N/A |
| 3 | Enter the password | The account's correct password | N/A |
| 4 | Submit the form | N/A | The portfolio page opens |
| 5 | Look at the top bar | N/A | The top bar shows the user as signed in |

**Expected Result (overall):** The user is signed in and on the portfolio page.

---

### TC-002: Wrong password shows one clear error

- **Priority:** P1 (the ticket's second criterion)
- **Labels:** regression
- **Label reason:** automation: needs a verified account (real inbox). regression: a failed sign-in is a security rule.
- **Regression folder:** regression/sign-in
- **Source:** US1-AC2 (wrong password: one clear "email or password is incorrect" error, stays on the sign-in page, email kept)
- **Objective:** Verify that a wrong password is rejected with a clear error and the email is kept.
- **Preconditions:** A verified account exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The sign-in form is shown |
| 2 | Enter the email | `verified.user@example.com` | N/A |
| 3 | Enter a wrong password | Any password that is not the account's | N/A |
| 4 | Submit the form | N/A | An error says the email or password is incorrect |
| 5 | Look at the email field | N/A | The email is still filled in and the user is still on the sign-in page |

**Expected Result (overall):** The user is not signed in and sees one clear error; the email stays filled.

---

### TC-003: Unverified account is not signed in and can resend the email

- **Priority:** P1 (access rule: unverified users)
- **Labels:** regression
- **Label reason:** automation: sending the verification email needs a real inbox to check. regression: access rule.
- **Regression folder:** regression/sign-in
- **Source:** US1-AC4 (unverified account, correct credentials: not signed in, message to verify the email, button to resend)
- **Objective:** Verify that an unverified user cannot sign in and is offered a new verification email.
- **Preconditions:** An account exists whose email has not been verified.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The sign-in form is shown |
| 2 | Enter the unverified account's email and correct password | `unverified.user@example.com` and its password | N/A |
| 3 | Submit the form | N/A | A message asks the user to verify their email first, with a button to send the verification email again |
| 4 | Look at the top bar | N/A | The user is not shown as signed in |
| 5 | Choose the resend button | N/A | A confirmation says a new verification email was sent |

**Expected Result (overall):** The user is not signed in and can request a new verification email.

---

### TC-004: Session persists across page reloads

- **Priority:** P1 (the ticket's last criterion)
- **Labels:** regression
- **Label reason:** automation: needs a verified account (real inbox). regression: session handling breaks easily.
- **Regression folder:** regression/sign-in
- **Source:** US2-AC1 (signed-in user reloads any page: still signed in, top bar shows the account)
- **Objective:** Verify that a signed-in user stays signed in after reloads.
- **Preconditions:** A verified account exists and the user is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Reload the portfolio page | N/A | The user is still signed in and the top bar shows their account |
| 2 | Open another page, for example Explore, then reload it | N/A | The user is still signed in |
| 3 | Repeat the reload ten times | 10 reloads (the success criterion) | The user is still signed in each time |

**Expected Result (overall):** The user stays signed in through every reload.

---

### TC-005: Sign out from the account menu

- **Priority:** P1 (named in the ticket's title)
- **Labels:** regression
- **Label reason:** automation: needs a signed-in user (real inbox). regression: access rule.
- **Regression folder:** regression/sign-in
- **Source:** US3-AC1 (signed-in user chooses sign out: session ends, lands on the home page signed out)
- **Objective:** Verify that signing out ends the session.
- **Preconditions:** A verified user is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the account menu | N/A | A sign-out action is shown |
| 2 | Choose sign out | N/A | The home page opens |
| 3 | Look at the top bar | N/A | The sign-in item is shown, not the account |
| 4 | Reload the page | N/A | The user is still signed out |

**Expected Result (overall):** The session has ended and the app shows the signed-out state.

---

### TC-006: Request a reset link and set a new password

- **Priority:** P1 (the ticket's reset criterion)
- **Labels:** regression
- **Label reason:** automation: needs a real inbox for the link. regression: the only way back for a locked-out user.
- **Regression folder:** regression/password-reset
- **Source:** US4-AC1, US4-AC2, US4-AC3, US4-AC7 (request the link, open it within one hour, set a password of at least 8 characters, old password stops working)
- **Objective:** Verify the whole reset flow from request to signing in with the new password.
- **Preconditions:** A verified account exists. The tester can read its inbox.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page and choose "forgot password" | N/A | A form asks for the email |
| 2 | Enter the account's email and submit | `verified.user@example.com` | A neutral message says a link was sent if an account exists |
| 3 | Open the inbox and the reset email | N/A | A reset email has arrived |
| 4 | Open the link within one hour | N/A | A form to set a new password is shown |
| 5 | Enter a new password and submit | Exactly 8 characters (the stated limit) | The user stays signed in and the portfolio page opens |
| 6 | Sign out, then sign in with the old password | The old password | An error says the email or password is incorrect |
| 7 | Sign in with the new password | The new password | The portfolio page opens |

**Expected Result (overall):** The password is changed, the old one fails, the new one works.

---

### TC-007: Expired or already used reset link shows a clear message

- **Priority:** P1 (the ticket's "expires" criterion)
- **Labels:** regression
- **Label reason:** automation: needs a real inbox and a link older than an hour. regression: link expiry is a security rule.
- **Regression folder:** regression/password-reset
- **Source:** US4-AC5 (link older than one hour or already used: clear message and a way to request a new link)
- **Objective:** Verify that a used or expired reset link is refused with a way forward.
- **Preconditions:** A reset email that was already used, and another older than one hour.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the already used link | N/A | A message says the link is no longer valid, with a way to request a new one |
| 2 | Open the link older than one hour | One hour (the stated limit) plus a minute | The same message appears |
| 3 | Use the way to request a new link | N/A | The forgot-password form opens |

**Expected Result (overall):** Neither link changes a password, and the user can ask for a new one.

---

### TC-008: Unknown email shows the same error as a wrong password

- **Priority:** P2 (validation message; also stops account enumeration)
- **Labels:** automation
- **Label reason:** automation: a browser form with a fixed `example.com` address and a visible message, no account needed. regression: not labelled because TC-002 covers the same message for a real account.
- **Source:** US1-AC3 (email with no account: same error as for a wrong password)
- **Objective:** Verify that the page does not reveal which emails have accounts.
- **Preconditions:** No account exists for `no.account@example.com`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The sign-in form is shown |
| 2 | Enter an email with no account and any password | `no.account@example.com`, `Password123` | N/A |
| 3 | Submit the form | N/A | The same error appears as for a wrong password: the email or password is incorrect |

**Expected Result (overall):** The error text is the same as in TC-002.

---

### TC-009: Empty or badly formed sign-in fields show field errors

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: validation visible in the browser with fixed data. regression: not labelled; low risk of silent breakage.
- **Source:** US1-AC5 (empty or badly formed email, or empty password: error on that field)
- **Objective:** Verify field-level validation on the sign-in form.
- **Preconditions:** None.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The form is shown |
| 2 | Submit with an empty email | Email empty, password `Password123` | An error appears on the email field |
| 3 | Submit with a badly formed email | `not-an-email` | An error appears on the email field |
| 4 | Submit with an empty password | `a@example.com`, password empty | An error appears on the password field |

**Expected Result (overall):** Each invalid input shows an error on its own field and nobody is signed in.

---

### TC-010: Sign-in with the service unreachable shows a retryable error

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: the browser cannot stop the auth service. regression: not labelled, a one-off failure check.
- **Source:** US1-AC6 (service cannot be reached: retryable error, entered email kept)
- **Objective:** Verify that a service outage is reported and the email is kept.
- **Preconditions:** The auth service is unreachable (for example network disabled for the app).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | The form is shown |
| 2 | Enter an email and password and submit | `verified.user@example.com`, any password | A retryable error is shown |
| 3 | Look at the email field | N/A | The email is still filled in |
| 4 | Restore the service and submit again | N/A | The sign-in works |

**Expected Result (overall):** The user sees a retryable error and keeps the entered email.

---

### TC-011: Signed-in user opening sign-in is sent to the portfolio page

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a signed-in user (real inbox). regression: not labelled, minor convenience.
- **Source:** US1-AC7 (signed-in user opens the sign-in page: sent to the portfolio page)
- **Objective:** Verify the redirect for signed-in users.
- **Preconditions:** A verified user is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page address | N/A | The portfolio page opens instead |
| 2 | Open the forgot-password page address | N/A | The portfolio page opens instead |

**Expected Result (overall):** Signed-in users never see the sign-in or forgot-password forms.

---

### TC-012: Session persists after closing and reopening the browser

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: closing the whole browser is outside a single test, and it needs a signed-in user. regression: not labelled; TC-004 covers reloads.
- **Source:** US2-AC2 (user closes and reopens the browser, no fixed time limit: still signed in)
- **Objective:** Verify the session survives a browser restart.
- **Preconditions:** A verified user is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Close the browser completely and open it again | N/A | N/A |
| 2 | Open the app | N/A | The user is still signed in |

**Expected Result (overall):** The user is still signed in.

---

### TC-013: Ended or expired session is treated as signed out without an error

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a signed-in user and a way to end the session on the server. regression: not labelled.
- **Source:** US2-AC3 (session expired or ended: treated as signed out, no error shown)
- **Objective:** Verify a quiet fall back to the signed-out state.
- **Preconditions:** A user is signed in, and their session is then ended (for example by a password reset in another browser).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | End the session on the server side | N/A | N/A |
| 2 | Open any page | N/A | The page shows the signed-out state |
| 3 | Look for error messages | N/A | No error is shown |

**Expected Result (overall):** The user is treated as signed out and sees no error.

---

### TC-014: Reset request for an unknown email gets the same neutral message

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: browser form with a fixed `example.com` address and a visible message. regression: not labelled; TC-006 covers the main flow.
- **Source:** US4-AC1 (same neutral message appears for an email with no account)
- **Objective:** Verify that the reset request does not reveal whether an account exists.
- **Preconditions:** No account exists for `no.account@example.com`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page and choose "forgot password" | N/A | The forgot-password form is shown |
| 2 | Enter the email and submit | `no.account@example.com` | A neutral message says a link was sent if an account exists |

**Expected Result (overall):** The message matches the one shown for a real account in TC-006.

---

### TC-015: Weak new password is rejected and the link stays valid

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real inbox for the link. regression: not labelled.
- **Source:** US4-AC4 (password shorter than 8 characters: same weak-password error as sign-up, link stays valid)
- **Objective:** Verify the password rule on the reset form.
- **Preconditions:** A valid, unused reset link.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the reset link | N/A | The new-password form is shown |
| 2 | Enter a short password and submit | 7 characters (just under the limit of 8) | The weak-password error from sign-up is shown |
| 3 | Enter a valid password and submit | 8 characters | The password changes |

**Expected Result (overall):** The short password is refused and the same link still works afterwards.

---

### TC-016: Second reset request within a minute shows a wait message

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real account and mailbox to see that no second email arrives. regression: not labelled.
- **Source:** US4-AC6 (second request in under a minute: short wait message, no second email)
- **Objective:** Verify the one-a-minute limit.
- **Preconditions:** A verified account; a reset was requested less than a minute ago.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Request a reset for the account | N/A | The neutral message is shown |
| 2 | Request again straight away | Under 60 seconds (the stated limit) | A short wait message is shown |
| 3 | Check the inbox | N/A | Only one reset email has arrived |

**Expected Result (overall):** A second email is not sent within a minute.

---

### TC-017: Back button after sign-out shows no private data

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a signed-in user, which needs a verified account (real inbox). regression: not labelled.
- **Source:** US3-AC2 (signed-out user presses back: no private data shown without signing in again)
- **Objective:** Verify that the back button does not reveal signed-in content.
- **Preconditions:** A user has just signed out after viewing the portfolio page.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | After signing out, use the browser's back button | N/A | No private data is shown |
| 2 | Reload the page | N/A | The signed-out state or the sign-in page is shown |

**Expected Result (overall):** Private data stays hidden until the user signs in again.

---

### TC-018: Sign-in item in the top bar for a signed-out visitor

- **Priority:** P3
- **Labels:** automation, regression
- **Label reason:** automation: visible link and URL in a browser, no account needed. regression: navigation that other changes to the shell could break.
- **Regression folder:** regression/sign-in
- **Source:** FR-008 (sign-in item when signed out), part of the User Story 1 main flow
- **Objective:** Verify that a signed-out visitor can reach the sign-in page from the top bar.
- **Preconditions:** The visitor is signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The top bar shows a sign-in item |
| 2 | Choose the sign-in item | N/A | The sign-in page opens |

**Expected Result (overall):** The sign-in page is one click away.

---

### TC-019: Reset link opened while another user is signed in

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a real inbox. regression: not labelled.
- **Source:** Edge case: a reset link opened while another user is signed in acts on the link's account
- **Objective:** Verify the reset applies to the link's account, not the signed-in one.
- **Preconditions:** User A is signed in; a valid reset link exists for user B.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open user B's reset link in user A's browser | N/A | The new-password form is shown |
| 2 | Set a new password | 8 characters | The password of user B changes |
| 3 | Sign in as user A with A's old password | N/A | User A's password is unchanged |

**Expected Result (overall):** Only user B's password changed.

---

### TC-020: Reset link opened in a different browser

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a real inbox and two browsers. regression: not labelled.
- **Source:** Edge case: a reset link opened in a different browser than the one that asked still works
- **Objective:** Verify the link does not depend on the requesting browser.
- **Preconditions:** A reset requested in browser 1; the tester reads the email.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the link in browser 2 | N/A | The new-password form is shown |
| 2 | Set a new password | 8 characters | The password changes |

**Expected Result (overall):** The reset completes in the other browser.

---

## Not covered or unclear

- Edge case "wrong-password and unknown-email errors must not reveal whether an email has an account": covered by TC-002, TC-008 and TC-014.
- Edge case "repeated failed sign-ins show the same error; limiting is left to the auth service": no case, since it states no rule to test beyond TC-002.
- Edge case "email service slow or fails; no account data is lost": no case; no observable result is stated beyond a clear message, which the spec does not word.
- FR-015 (no passwords, tokens or personal data in logs, error monitoring or the repository) is a requirement, not a scenario; checked by Vitest and review, not here.
- FR-006 and the Assumptions say the session has no fixed time limit; no case tests a long wait.
- Success criteria SC-001 (under 30 seconds) and SC-004 (under 3 minutes) are timing targets used in no case's steps; they can be timed during TC-001 and TC-006.
- The analysis report's proposals (analytics events) were left out.
