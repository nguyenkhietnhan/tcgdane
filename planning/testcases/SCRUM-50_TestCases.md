# SCRUM-50: Clear the return-to cookie when sign-up or sign-in has no return path - Test Cases

- **Source:** specs/SCRUM-50-clear-return-to-cookie/spec.md (Jira SCRUM-50)
- **Generated:** 2026-12-14
- **Total:** 7 test cases (P1: 3, P2: 3, P3: 1)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign-up without a return path clears the remembered path | P1 | US1 scenario 1, FR-001 | none |
| TC-002 | Successful sign-in clears the remembered path | P1 | US2 scenario 1, FR-004 | none |
| TC-003 | Sign-up with a valid return path still remembers it | P1 | US1 scenario 3, FR-002 | none |
| TC-004 | Sign-up with an invalid return path clears the remembered path | P2 | US1 scenario 2 | none |
| TC-005 | Failed sign-up keeps the remembered path | P2 | US1 scenario 4, FR-003 | none |
| TC-006 | Failed or unverified sign-in keeps the remembered path | P2 | US2 scenario 2, FR-005 | none |
| TC-007 | Sign-up or sign-in with no remembered path works as before | P3 | Edge case: no remembered path | none |

## Test cases

### TC-001: Sign-up without a return path clears the remembered path

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, the final check needs a real verification email link and a cookie that only the server can read; regression: no, covered by unit tests.
- **Source:** US1 scenario 1 (a successful sign-up with no valid return path removes the remembered path)
- **Objective:** Verify a stale remembered path is removed by a later sign-up without a return path.
- **Preconditions:** Browser holds a `return-to` cookie from an earlier unverified sign-up started with a return path.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page directly (no return path) | N/A | Page loads |
| 2 | Submit a valid new sign-up | New `example.com` email, valid password | The check-your-email state is shown |
| 3 | Inspect the browser cookies | N/A | No `return-to` cookie |
| 4 | Open the verification link in the same browser | Link from the email | Visitor lands on `/?verified=1` |

**Expected Result (overall):** The old remembered path is gone and verification goes to the default page.

---

### TC-002: Successful sign-in clears the remembered path

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, needs a real verification email to finish the check; regression: no, covered by unit tests.
- **Source:** US2 scenario 1 (successful sign-in removes the remembered path)
- **Objective:** Verify a normal sign-in removes a stale remembered path.
- **Preconditions:** Browser holds a `return-to` cookie from an earlier unverified sign-up; a verified account exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | Page loads |
| 2 | Sign in with the verified account | Valid email and password | Visitor is sent to their destination as before |
| 3 | Inspect the browser cookies | N/A | No `return-to` cookie |
| 4 | Open a verification link in the same browser | Link from the email | Visitor lands on `/?verified=1` |

**Expected Result (overall):** The remembered path is removed and later verification goes to the default page.

---

### TC-003: Sign-up with a valid return path still remembers it

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, needs a real verification email; regression: no, existing tests already cover it.
- **Source:** US1 scenario 3 (valid return path is remembered and verification still goes to it)
- **Objective:** Verify the existing behaviour is unchanged.
- **Preconditions:** Signed out; no `return-to` cookie.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/portfolio` and choose sign up from the prompt | N/A | Sign-up page opens carrying the return path |
| 2 | Submit a valid new sign-up | New `example.com` email, valid password | The check-your-email state is shown |
| 3 | Open the verification link in the same browser | Link from the email | Visitor lands on `/portfolio` |

**Expected Result (overall):** The return path is remembered and used after verification.

---

### TC-004: Sign-up with an invalid return path clears the remembered path

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs cookie inspection and a real email; regression: no.
- **Source:** US1 scenario 2
- **Objective:** Verify an invalid return path is treated as none.
- **Preconditions:** Browser holds a `return-to` cookie from an earlier unverified sign-up.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page with an external return path | `?next=https://example.com` | Page loads |
| 2 | Submit a valid new sign-up | New `example.com` email, valid password | The check-your-email state is shown |
| 3 | Inspect the browser cookies | N/A | No `return-to` cookie |

**Expected Result (overall):** The remembered path is removed.

---

### TC-005: Failed sign-up keeps the remembered path

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs cookie inspection that the browser test cannot do; regression: no.
- **Source:** US1 scenario 4
- **Objective:** Verify a failed sign-up leaves the remembered path unchanged.
- **Preconditions:** Browser holds a `return-to` cookie.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page with no return path | N/A | Page loads |
| 2 | Submit a sign-up that fails | Invalid email or too-short password | A field error is shown |
| 3 | Inspect the browser cookies | N/A | The `return-to` cookie is still there with its old value |

**Expected Result (overall):** A failed sign-up changes nothing.

---

### TC-006: Failed or unverified sign-in keeps the remembered path

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs cookie inspection; regression: no.
- **Source:** US2 scenario 2
- **Objective:** Verify a failed sign-in does not clear the path.
- **Preconditions:** Browser holds a `return-to` cookie.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-in page | N/A | Page loads |
| 2 | Sign in with a wrong password | Verified email, wrong password | An error message is shown |
| 3 | Inspect the browser cookies | N/A | The `return-to` cookie is still there |
| 4 | Sign in with an unverified account | Unverified email and its password | The unverified message is shown |
| 5 | Inspect the browser cookies | N/A | The `return-to` cookie is still there |

**Expected Result (overall):** Failed sign-ins leave the remembered path.

---

### TC-007: Sign-up or sign-in with no remembered path works as before

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, a successful sign-up needs a real email; regression: no, edge case.
- **Source:** Edge case: no remembered path exists
- **Objective:** Verify no error occurs when there is nothing to clear.
- **Preconditions:** No `return-to` cookie.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in with a verified account | Valid email and password | Visitor is sent to the portfolio, no error |
| 2 | Sign out, then submit a valid new sign-up | New `example.com` email, valid password | The check-your-email state is shown, no error |

**Expected Result (overall):** Both actions work with no cookie present.

---

## Not covered or unclear

- Edge case "remembered path expires after one hour": unchanged behaviour, not tested here.
- Edge case "sign-in with a valid return path also clears the remembered path": covered by unit tests in the plan; no separate manual case.
- No case is labelled `automation`: every flow needs a real verification email or cookie inspection.
