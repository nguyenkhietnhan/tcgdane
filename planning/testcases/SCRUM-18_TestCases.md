# SCRUM-18: Email sign-up, verification, default Main - Test Cases

- **Source:** specs/SCRUM-18-email-sign-up-verification-default-main/spec.md (section "User Scenarios & Testing")
- **Generated:** 2026-12-14 (regenerated with labels)
- **Total:** 18 test cases (P1: 6, P2: 8, P3: 4)
- **Labels:** automation: 3, regression: 10

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign up with a valid email and password | P1 | US1-AC1 | regression |
| TC-002 | Open a valid verification link | P1 | US2-AC1 | regression |
| TC-003 | Unverified user cannot save portfolio, holding or watch | P1 | US3-AC1 | regression |
| TC-004 | Verified user can save their own data | P1 | US3-AC2 | regression |
| TC-005 | New account has profile and one portfolio "Main" | P1 | US4-AC1 | regression |
| TC-006 | Failure while creating "Main" leaves no half-created account | P1 | US4-AC2 | regression |
| TC-007 | Duplicate email shows "already in use" error | P2 | US1-AC2 | regression |
| TC-008 | Password shorter than 8 characters is rejected | P2 | US1-AC3 | automation, regression |
| TC-009 | Invalid email format shows error on the email field | P2 | US1-AC4 | automation, regression |
| TC-010 | Service unreachable shows retryable error and keeps the email | P2 | US1-AC5 | none |
| TC-011 | Expired or already used link shows message and offers a new email | P2 | US2-AC2 | none |
| TC-012 | Resend verification email with 60-second cooldown | P2 | US2-AC3 | none |
| TC-013 | Signed-out visitor sees a sign-up link in top bar and mobile menu | P2 | US5-AC1 | automation, regression |
| TC-014 | Email and password do not appear in error reports or logs | P2 | Edge case: no email or password in reports | none |
| TC-015 | Simultaneous sign-ups with the same email | P3 | Edge case: same moment | none |
| TC-016 | Emails differing only in letter case are the same address | P3 | Edge case: letter case | none |
| TC-017 | Closing the tab before verifying keeps the account unverified | P3 | Edge case: tab closed | none |
| TC-018 | A verified user always has "Main" | P3 | Edge case: no verified user without Main | none |

## Test cases

### TC-001: Sign up with a valid email and password

- **Priority:** P1 (main flow of User Story 1)
- **Labels:** regression
- **Label reason:** automation: step 5 needs a real inbox to see the verification email. regression: the main flow every release must keep.
- **Regression folder:** regression/sign-up
- **Source:** US1-AC1 (unused email, valid email, password of at least 8 characters: account created, verification email sent, page tells the visitor to check their email)
- **Objective:** Verify that a visitor can create an account and is told to check their email.
- **Preconditions:** The email address has no account. The tester can read the inbox of that address.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The sign-up form is shown |
| 2 | Enter an email address | Unused email, for example `new.user@example.com` | N/A |
| 3 | Enter a password | Exactly 8 characters (the stated limit) | N/A |
| 4 | Submit the form | N/A | The page tells the visitor to check their email |
| 5 | Open the inbox of the address | N/A | A verification email has arrived |

**Expected Result (overall):** An account exists for the email, a verification email was sent, and the page asks the visitor to check their email.

---

### TC-002: Open a valid verification link

- **Priority:** P1 (verification enables saving data)
- **Labels:** regression
- **Label reason:** automation: the link comes from a real inbox. regression: verification enables saving data.
- **Regression folder:** regression/sign-up
- **Source:** US2-AC1 (valid link: address verified, user signed in, lands on home page with confirmation message)
- **Objective:** Verify that a valid link verifies the address, signs the user in and shows a confirmation on the home page.
- **Preconditions:** An account was created (TC-001) and its verification email is unused and not expired.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the link in the verification email | The link from the email | N/A |
| 2 | Observe the page that loads | N/A | The user lands on the home page with a confirmation message |
| 3 | Check that the user is signed in | N/A | The user is signed in without entering credentials |

**Expected Result (overall):** The address is marked verified, the user is signed in and sees a confirmation message on the home page.

---

### TC-003: Unverified user cannot save portfolio, holding or watch

- **Priority:** P1 (access rule; data protection)
- **Labels:** regression
- **Label reason:** automation: writes are checked in the data layer, not in a browser (pgTAP covers them). regression: access and data-protection rule.
- **Regression folder:** regression/sign-up
- **Source:** US3-AC1 (unverified user tries to create, change or delete a portfolio, holding or watch: refused, nothing stored)
- **Objective:** Verify that every write to portfolio, holding and watch data is refused for an unverified account.
- **Preconditions:** An account exists whose email is not verified.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Try to create a portfolio as the unverified user | Any name | The change is refused |
| 2 | Try to change the existing portfolio "Main" | Any new name | The change is refused |
| 3 | Try to delete the portfolio "Main" | N/A | The change is refused |
| 4 | Try to create, change and delete a holding | Any holding data | Each change is refused |
| 5 | Try to create, change and delete a watch | Any watch data | Each change is refused |
| 6 | Read back the data of the account | N/A | Nothing was stored or changed |

**Expected Result (overall):** All create, change and delete attempts on portfolio, holding and watch data are refused and nothing is stored.

---

### TC-004: Verified user can save their own data

- **Priority:** P1 (counterpart of TC-003; access rule)
- **Labels:** regression
- **Label reason:** automation: needs two verified accounts and direct data access, not a browser. regression: counterpart of TC-003 and the isolation rule.
- **Regression folder:** regression/sign-up
- **Source:** US3-AC2 (verified user does the same: it works, for their own data only)
- **Objective:** Verify that a verified user can create, change and delete data, and only their own.
- **Preconditions:** Two verified accounts, A and B, each with data.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | As A, create a portfolio, a holding and a watch | Any valid data | Each is saved |
| 2 | As A, change each of them | Any valid data | Each change is saved |
| 3 | As A, delete each of them | N/A | Each is deleted |
| 4 | As A, try to change or delete data that belongs to B | B's data | The attempt is refused or the data is not visible to A |

**Expected Result (overall):** A verified user can save changes to their own data and cannot affect another user's data.

---

### TC-005: New account has profile and one portfolio "Main"

- **Priority:** P1 (SC-002 and the add flow depend on it)
- **Labels:** regression
- **Label reason:** automation: checks database rows, not a browser. regression: every new account must get 'Main' (SC-002).
- **Regression folder:** regression/sign-up
- **Source:** US4-AC1 (one portfolio named "Main" and one profile with free plan, USD belong to the new account)
- **Objective:** Verify that sign-up creates exactly one "Main" portfolio and one profile.
- **Preconditions:** A new account was just created through sign-up.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | List the portfolios that belong to the new account | N/A | Exactly one portfolio exists, named "Main" |
| 2 | Look at the profile of the account | N/A | Exactly one profile exists, with plan free and currency USD |

**Expected Result (overall):** The account owns one profile (free plan, USD) and one portfolio named "Main", created without any user action.

---

### TC-006: Failure while creating "Main" leaves no half-created account

- **Priority:** P1 (data integrity)
- **Labels:** regression
- **Label reason:** automation: needs a way to make 'Main' fail, which a browser cannot do. regression: all-or-nothing sign-up protects data integrity.
- **Regression folder:** regression/sign-up
- **Source:** US4-AC2 (failure while creating "Main": no account is left half-created)
- **Objective:** Verify that sign-up is all or nothing.
- **Preconditions:** A way to make the creation of "Main" fail in a test environment (see "Not covered or unclear"). An unused email.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Cause the creation of "Main" to fail | N/A | N/A |
| 2 | Submit the sign-up form | Unused email, password of 8 or more characters | Sign-up reports a failure |
| 3 | Check whether an account, profile or portfolio exists for the email | N/A | None exists |

**Expected Result (overall):** No account, profile or portfolio remains after the failed sign-up.

---

### TC-007: Duplicate email shows "already in use" error

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: needs an existing account and an inbox check for 'no second email'. regression: stable error rule that other changes could break.
- **Regression folder:** regression/sign-up
- **Source:** US1-AC2 (email that already has an account: error that it is already in use, no second account or email)
- **Objective:** Verify the duplicate-email error and that nothing is created.
- **Preconditions:** An account exists for `existing@example.com`. The tester can read its inbox.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The form is shown |
| 2 | Enter the existing email and a valid password | `existing@example.com`, 8 or more characters | N/A |
| 3 | Submit the form | N/A | An error says the email is already in use |
| 4 | Check the inbox and the account list | N/A | No new verification email arrived and no second account exists |

**Expected Result (overall):** The visitor sees an "already in use" error, and no second account or email is created.

---

### TC-008: Password shorter than 8 characters is rejected

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: validation text is visible in the browser and fails before any call to Supabase, so no account or inbox is needed. regression: the password rule must keep holding; 7 characters is the boundary.
- **Regression folder:** regression/sign-up
- **Source:** US1-AC3 (password shorter than 8 characters: error that the password is too weak, no account created)
- **Objective:** Verify the weak-password error just below the stated limit.
- **Preconditions:** Unused email.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The form is shown |
| 2 | Enter an unused email and a password of 7 characters | `new.user2@example.com`, 7 characters | N/A |
| 3 | Submit the form | N/A | An error says the password is too weak |
| 4 | Check the account list | N/A | No account exists for the email |

**Expected Result (overall):** The visitor sees a weak-password error and no account is created.

---

### TC-009: Invalid email format shows error on the email field

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: validation text on the email field is visible in the browser and needs no account or inbox. regression: stable form validation.
- **Regression folder:** regression/sign-up
- **Source:** US1-AC4 (invalid email format: error on the email field)
- **Objective:** Verify email validation.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The form is shown |
| 2 | Enter a malformed email and a valid password | `not-an-email`, 8 or more characters | N/A |
| 3 | Submit the form | N/A | An error is shown on the email field |

**Expected Result (overall):** The visitor sees an error on the email field and no account is created.

---

### TC-010: Service unreachable shows retryable error and keeps the email

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: the browser cannot make the server's call to the service fail. regression: needs a method to stop the service that the team has not agreed (see below), so it is not a repeatable release check yet.
- **Source:** US1-AC5 (service cannot be reached: retryable error, entered email kept)
- **Objective:** Verify the failure handling of the sign-up form.
- **Preconditions:** A way to make the service unreachable (see "Not covered or unclear").

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The form is shown |
| 2 | Make the service unreachable | N/A | N/A |
| 3 | Enter an email and a valid password, then submit | Unused email, 8 or more characters | An error is shown that lets the visitor try again |
| 4 | Look at the email field | N/A | The entered email is still there |

**Expected Result (overall):** The visitor sees a retryable error and does not have to retype the email.

---

### TC-011: Expired or already used link shows message and offers a new email

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs real expired and used links from an inbox. regression: needs a manual link, not repeatable every release.
- **Source:** US2-AC2 (expired or already used link: page says so and offers a way to request a new email)
- **Objective:** Verify both failed-link cases.
- **Preconditions:** One verification link that has already been used (for example from TC-002) and one that has expired.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the already used link | Link used in TC-002 | The page says the link was already used and offers a way to request a new email |
| 2 | Open the expired link | Expired link | The page says the link has expired and offers a way to request a new email |

**Expected Result (overall):** For both links the page states what is wrong and offers to send a new email.

---

### TC-012: Resend verification email with 60-second cooldown

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a real inbox and a 60-second wait. regression: timing depends on the mail service, so it is a manual check.
- **Source:** US2-AC3 (new email sent on request; repeated requests within 60 seconds refused with a message saying when to try again)
- **Objective:** Verify resending and the 60-second cooldown.
- **Preconditions:** An unverified account whose email has not been resent in the last 60 seconds.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Request a new verification email | N/A | A new email is sent |
| 2 | Request another one within 60 seconds | N/A | The request is refused with a message saying when to try again |
| 3 | Wait 60 seconds, then request again | 60 seconds | A new email is sent |

**Expected Result (overall):** A new email is sent on request, and requests inside the 60-second cooldown are refused with a message about when to retry.

---

### TC-013: Signed-out visitor sees a sign-up link in top bar and mobile menu

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** automation: visible links and navigation in the browser, desktop and mobile width, no account needed. regression: the entry point to sign-up must not disappear.
- **Regression folder:** regression/sign-up
- **Source:** US5-AC1 (signed-out visitor: visible link to sign up in the top bar or mobile menu)
- **Objective:** Verify the entry points to sign-up.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the app on a desktop-width screen and open the Account menu in the top bar | N/A | The menu shows a link "Sign up" |
| 2 | Select the sign-up link | N/A | The sign-up page opens |
| 3 | Open the app on a mobile-width screen and open the mobile menu | N/A | The menu shows a link to sign up |
| 4 | Select the sign-up link | N/A | The sign-up page opens |

**Expected Result (overall):** Both the top bar and the mobile menu link a signed-out visitor to the sign-up page.

---

### TC-014: Email and password do not appear in error reports or logs

- **Priority:** P2 (privacy; stated as a rule for errors)
- **Labels:** none
- **Label reason:** automation: needs access to error reports and logs, not a browser. regression: depends on monitoring access, a manual check.
- **Source:** Edge case: "Password or email must never appear in error reports or logs"
- **Objective:** Verify that failed sign-ups report errors without the email or password.
- **Preconditions:** Access to the error reports and logs. Sign-ups that fail: duplicate email, weak password and unreachable service.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Cause a failed sign-up with a recognizable email and password | `marker.user@example.com`, a recognizable password | The sign-up fails with an error |
| 2 | Search the error reports and logs for the email | `marker.user@example.com` | No match |
| 3 | Search the error reports and logs for the password | The password used | No match |

**Expected Result (overall):** Neither the email nor the password appears in any error report or log.

---

### TC-015: Simultaneous sign-ups with the same email

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs two requests at the same moment and an account check. regression: a rare race, a one-off check.
- **Source:** Edge case: "Two sign-ups with the same email at the same moment: one succeeds, the other shows the duplicate error"
- **Objective:** Verify that only one of two simultaneous sign-ups succeeds.
- **Preconditions:** Unused email. Two browser sessions ready with the form filled in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | In two sessions enter the same email and a valid password | Same unused email, 8 or more characters | N/A |
| 2 | Submit both forms at the same moment | N/A | One shows the success message, the other shows the duplicate-email error |
| 3 | Check the account list | N/A | Exactly one account exists for the email |

**Expected Result (overall):** One sign-up succeeds, the other shows the duplicate error, and only one account exists.

---

### TC-016: Emails differing only in letter case are the same address

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs an existing account. regression: needs an existing account, so it is a manual check for now.
- **Source:** Edge case: "Email addresses that differ only in letter case count as the same address"
- **Objective:** Verify that case does not create a second account.
- **Preconditions:** An account exists for `case.user@example.com`.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | The form is shown |
| 2 | Enter the same address with different letter case and a valid password | `Case.User@Example.com`, 8 or more characters | N/A |
| 3 | Submit the form | N/A | The duplicate-email error is shown |

**Expected Result (overall):** The address is treated as already in use and no second account is created.

---

### TC-017: Closing the tab before verifying keeps the account unverified

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs an inbox and account state. regression: edge case, a one-off check.
- **Source:** Edge case: "The user closes the tab before verifying: the account stays unverified and can request a new email"
- **Objective:** Verify the state of an account that was never verified.
- **Preconditions:** An account was just created by sign-up (TC-001).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Close the tab without opening the verification link | N/A | N/A |
| 2 | Check the state of the account | N/A | The account exists and is unverified |
| 3 | Request a new verification email | N/A | A new email is sent |

**Expected Result (overall):** The account stays unverified and can get a new verification email.

---

### TC-018: A verified user always has "Main"

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks portfolios in the database and uses a real link. regression: overlaps TC-005, so it is not repeated here.
- **Source:** Edge case: "A verified user with no 'Main' must not occur; the account and 'Main' are created together"
- **Objective:** Verify that "Main" exists for an account at every point, including right after verification.
- **Preconditions:** A new account that has not been verified.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check the portfolios of the account before verification | N/A | "Main" exists |
| 2 | Verify the address with the link from the email | Link from the email | The user is verified |
| 3 | Check the portfolios of the account again | N/A | "Main" exists, and there is only one |

**Expected Result (overall):** "Main" exists from account creation and is still there after verification.

---

## Not covered or unclear

- **Requirements, Success Criteria and Assumptions sections of the spec** (FR-001 to FR-013, SC-001 to SC-005, Assumptions): the input for this run is the User Scenarios & Testing section. FR/SC items that repeat a scenario are covered through it (for example FR-006 by TC-008, SC-002 by TC-005). SC-001 (sign-up in under 1 minute) and the `sign_up` analytics event (skipped per Assumptions) have no case.
- **"Weak password"** is only described as "shorter than 8 characters" in the user story; TC-008 tests 7 characters and TC-001 tests exactly 8, as stated. No complexity rules are stated, so none are tested.
- **Error and confirmation message texts** are not given in the spec, so expected results describe their meaning ("already in use", "too weak") rather than exact wording.
- **TC-006 and TC-010** need a way to force a failure (a failing "Main" creation, an unreachable service). The spec does not say how a tester does this; the method must be agreed with the team.
- **TC-015** needs two requests at the same moment, which may need a tool or script rather than manual clicks.
- **TC-003 and TC-004** do not say which screens exist for saving portfolios, holdings and watches (the spec says the refusal is in the data layer, "whatever the screen does"); the tester may need direct data access.
- **TC-012** step 3: "when they can try again" is not specified (countdown or time); only that the message says when.
