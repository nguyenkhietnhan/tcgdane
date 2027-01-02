# SCRUM-157: Resending the sign-up email - Test Cases

- **Source:** specs/SCRUM-157-sign-up-resend-email/spec.md
- **Generated:** 2026-12-25
- **Total:** 8 test cases (P1: 3, P2: 2, P3: 3)
- **Labels:** automation: 0, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Verified account is told by email | P1 | US1-AS1, FR-001, FR-002, FR-008 | regression |
| TC-002 | Unverified account gets a new verification link | P1 | US2-AS1, FR-003 | regression |
| TC-003 | Failed send is reported, not shown as sent | P1 | US1-AS2, FR-005 | none |
| TC-004 | Unknown address sends nothing | P2 | US2-AS2, FR-004, SC-002 | none |
| TC-005 | Verified answer is not faster than 500 ms | P2 | FR-007 | none |
| TC-006 | Second request within a minute is refused | P3 | Edge case: limits, FR-006 | none |
| TC-007 | Per-client and hourly limits apply | P3 | Edge case: limits, FR-006 | none |
| TC-008 | Address with capitals and spaces | P3 | Edge case: capitals or spaces | none |

## Test cases

### TC-001: Verified account is told by email

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: sign-up access path.
- **Regression folder:** regression/sign-up
- **Source:** US1-AS1, FR-001, FR-002, FR-008
- **Objective:** Verified account is told by email.
- **Preconditions:** A verified account for collector@example.com; inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-up?error=link | N/A | The expired-link form shows |
| 2 | Enter the address and press Send a new link | collector@example.com | Check your email shows |
| 3 | Open the inbox | N/A | One email says the address is already verified, with a link to the app's sign-in page and no one-time or expiry claim |

**Expected Result (overall):** Verified account is told by email.

---

### TC-002: Unverified account gets a new verification link

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: sign-up access path.
- **Regression folder:** regression/sign-up
- **Source:** US2-AS1, FR-003
- **Objective:** Unverified account gets a new verification link.
- **Preconditions:** An unverified account; inbox running; a minute since the last email

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email again | the account's address | The page says a new email is on its way |
| 2 | Open the inbox | N/A | A new verification link arrives |

**Expected Result (overall):** Unverified account gets a new verification link.

---

### TC-003: Failed send is reported, not shown as sent

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** US1-AS2, FR-005
- **Objective:** Failed send is reported, not shown as sent.
- **Preconditions:** A verified account; mail service stopped

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email again | the account's address | The same error message as for a failed verification email; the report holds no personal data |

**Expected Result (overall):** Failed send is reported, not shown as sent.

---

### TC-004: Unknown address sends nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** US2-AS2, FR-004, SC-002
- **Objective:** Unknown address sends nothing.
- **Preconditions:** No account for the address

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email again | nobody@example.com | Same on-screen answer as for an account |
| 2 | Open the inbox | N/A | No email |

**Expected Result (overall):** Unknown address sends nothing.

---

### TC-005: Verified answer is not faster than 500 ms

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** FR-007
- **Objective:** Verified answer is not faster than 500 ms.
- **Preconditions:** A verified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email again and time the answer | N/A | The answer takes at least 500 ms |

**Expected Result (overall):** Verified answer is not faster than 500 ms.

---

### TC-006: Second request within a minute is refused

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** Edge case: limits, FR-006
- **Objective:** Second request within a minute is refused.
- **Preconditions:** A verified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email | N/A | Sent |
| 2 | Ask again at once | N/A | A wait time is shown and no second email arrives |

**Expected Result (overall):** Second request within a minute is refused.

---

### TC-007: Per-client and hourly limits apply

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** Edge case: limits, FR-006
- **Objective:** Per-client and hourly limits apply.
- **Preconditions:** Verified accounts

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask 11 times in 10 minutes from one client | 11 addresses | The 11th is refused |
| 2 | Reach 200 sent emails in an hour | N/A | No further email is sent and the failure is shown |

**Expected Result (overall):** Per-client and hourly limits apply.

---

### TC-008: Address with capitals and spaces

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a mail inbox, database state or timing that a browser check cannot settle; regression: covered by Vitest tests.
- **Source:** Edge case: capitals or spaces
- **Objective:** Address with capitals and spaces.
- **Preconditions:** A verified account

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the email | ' Collector@Example.com ' | One email reaches the stored address |

**Expected Result (overall):** Address with capitals and spaces.

---

## Not covered or unclear

- Delivery on the host (mail settings, sender domain): out of this change (spec, Assumptions).
