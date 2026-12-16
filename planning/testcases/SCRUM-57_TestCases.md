# SCRUM-57: Guard the return-to cookie delete in sign-up and sign-in - Test Cases

- **Source:** specs/SCRUM-57-guard-return-to-cookie/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-57)
- **Generated:** 2026-12-16
- **Total:** 8 test cases (P1: 3, P2: 3, P3: 2)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign-up with a failing cookie store still shows check-email | P1 | AC-1, User Story 1 | none |
| TC-002 | Sign-in with a failing cookie store still redirects | P1 | AC-2, User Story 2 | none |
| TC-003 | No personal data reaches monitoring when the cookie fails | P1 | AC-3 | none |
| TC-004 | Sign-up with a working cookie store behaves as before | P2 | User Story 1, scenario 3 | none |
| TC-005 | Sign-in with a working cookie store behaves as before | P2 | User Story 2, scenario 3 | none |
| TC-006 | Failed sign-in does not touch the cookie guard | P2 | Edge case: wrong password, unverified account, failed sign-up | none |
| TC-007 | Failure when the cookie store is opened is covered | P3 | Edge case: failure when the store is opened | none |
| TC-008 | Sign-in redirect is not reported as a failure | P3 | Edge case: redirect must not be caught | none |

## Test cases

### TC-001: Sign-up with a failing cookie store still shows check-email

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, a failing cookie store cannot be produced from the browser (checked by a Vitest unit test); regression: no, the failure is very unlikely and covered by the unit test.
- **Source:** AC-1 (a sign-up where the cookie store throws still returns the check-email state and reports to Sentry)
- **Objective:** Verify a successful sign-up is not turned into an error by a cookie failure.
- **Preconditions:** Unit test with a mocked auth client that signs up successfully and a mocked cookie store whose set/delete throws; a mocked Sentry.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit a valid sign-up form with a valid return path | email `me@example.com`, a valid password, `next=/cards` | N/A |
| 2 | Read the returned state | N/A | The state is check-email for `me@example.com` |
| 3 | Read the Sentry mock | N/A | One report was captured |

**Expected Result (overall):** The visitor sees the check-email state and the failure is reported once.

---

### TC-002: Sign-in with a failing cookie store still redirects

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, a failing cookie store cannot be produced from the browser; regression: no, covered by the unit test.
- **Source:** AC-2 (a sign-in where the cookie store throws still redirects and reports to Sentry)
- **Objective:** Verify a successful sign-in is not turned into an error by a cookie failure.
- **Preconditions:** Unit test with a mocked auth client that signs in successfully and a mocked cookie store whose delete throws; a mocked Sentry and redirect.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Submit a valid sign-in form | email `me@example.com`, a valid password, no `next` | N/A |
| 2 | Read the redirect mock | N/A | The user is redirected to `/portfolio` |
| 3 | Repeat with a return path | `next=/cards` | The user is redirected to `/cards` |
| 4 | Read the Sentry mock | N/A | One report per sign-in was captured |

**Expected Result (overall):** The collector is redirected as usual and the failure is reported.

---

### TC-003: No personal data reaches monitoring when the cookie fails

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, inspects what is sent to Sentry, not browser output; regression: no, covered by the unit test.
- **Source:** AC-3 (no email, password or provider text is sent to Sentry)
- **Objective:** Verify the cookie failure reports hold no email, password or provider text.
- **Preconditions:** As TC-001 and TC-002, with a cookie error whose message contains the email and a provider-like text.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the sign-up with a failing cookie store | email `secret@example.com`, password `Secret-pass-1` | N/A |
| 2 | Inspect everything passed to the Sentry mock | N/A | It contains neither `secret@example.com`, `Secret-pass-1` nor the error message text |
| 3 | Run the sign-in with a failing cookie store and inspect the Sentry mock | same data | Same result as step 2 |

**Expected Result (overall):** Only a generic message and the error name are reported.

---

### TC-004: Sign-up with a working cookie store behaves as before

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, existing unit tests and sign-up e2e specs already cover this flow; regression: no, same.
- **Source:** User Story 1, acceptance scenario 3
- **Objective:** Verify the guard does not change the normal sign-up.
- **Preconditions:** Unit test with working mocks.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up with a valid return path | `next=/cards` | Cookie `return-to` is set to `/cards`; state is check-email |
| 2 | Sign up without a return path | no `next` | Cookie `return-to` is deleted; state is check-email |
| 3 | Check the Sentry mock | N/A | No report |

**Expected Result (overall):** Behaviour is unchanged when the cookie store works.

---

### TC-005: Sign-in with a working cookie store behaves as before

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, covered by existing unit tests; regression: no, same.
- **Source:** User Story 2, acceptance scenario 3
- **Objective:** Verify the guard does not change the normal sign-in.
- **Preconditions:** Unit test with working mocks.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in with valid credentials | N/A | Cookie `return-to` is deleted |
| 2 | Read the redirect mock | N/A | The user is redirected to the requested page or `/portfolio` |
| 3 | Check the Sentry mock | N/A | No report |

**Expected Result (overall):** Behaviour is unchanged when the cookie store works.

---

### TC-006: Failed sign-in or sign-up does not touch the cookie guard

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, covered by unit tests; regression: no, same.
- **Source:** Edge case: a wrong password, an unverified account or a failed sign-up must behave as today
- **Objective:** Verify unsuccessful attempts keep their current result and never reach the cookie code.
- **Preconditions:** Unit test with a cookie store that throws if used.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in with a wrong password | N/A | The invalid-credentials error is returned; cookie store not used |
| 2 | Sign in with an unverified account | N/A | The unverified state is returned; cookie store not used |
| 3 | Sign up with an email already in use | N/A | The email-in-use error is returned; cookie store not used |

**Expected Result (overall):** Results are as before and no cookie failure is reported.

---

### TC-007: Failure when the cookie store is opened is covered

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, cannot be produced from the browser; regression: no, covered by the unit test.
- **Source:** Edge case: the failure happens when the cookie store is opened, not only on write or delete
- **Objective:** Verify a throw from opening the store is handled in both actions.
- **Preconditions:** Unit test where `cookies()` itself rejects.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run a successful sign-up | N/A | State is check-email; one report |
| 2 | Run a successful sign-in | N/A | Redirect as usual; one report |

**Expected Result (overall):** Opening the store failing has the same safe result as a failing write or delete.

---

### TC-008: Sign-in redirect is not reported as a failure

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, checks mocks, not the browser; regression: no, covered by the unit test.
- **Source:** Edge case: sign-in redirects by design; the redirect must not be caught or reported
- **Objective:** Verify the redirect's intended throw is not caught by the cookie guard.
- **Preconditions:** Unit test with a working cookie store and a redirect mock that throws, as the real one does.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run a successful sign-in | N/A | The action ends with the redirect throw |
| 2 | Check the Sentry mock | N/A | No report |

**Expected Result (overall):** The redirect passes through and nothing is reported.

---

## Not covered or unclear

- Browser (Playwright) tests: none, because the cookie store failure cannot be produced from the browser; the ticket asks for unit tests only.
- Analysis report proposals (two short blocks instead of a shared helper) are design choices, not requirements; not tested.
