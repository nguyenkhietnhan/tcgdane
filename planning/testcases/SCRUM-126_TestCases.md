# SCRUM-126: Sign-in with Better Auth - Test Cases

- **Source:** specs/SCRUM-126-better-auth-sign-in/spec.md
- **Generated:** 2026-12-23
- **Total:** 12 test cases (P1: 5, P2: 6, P3: 1)
- **Labels:** automation: 11, regression: 7

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Sign up, verify through the inbox, land signed in | P1 | US1, FR-001, FR-004 | automation, regression |
| TC-002 | Return to the same card after sign-up | P1 | FR-007 | automation, regression |
| TC-003 | Sign in and sign out | P1 | US2 | automation, regression |
| TC-004 | Unverified account cannot sign in | P1 | FR-003 | automation, regression |
| TC-005 | Reset the password | P1 | US3, FR-006 | automation, regression |
| TC-006 | Used email, other letter case | P2 | FR-001 | automation, regression |
| TC-007 | Short password | P2 | FR-002 | automation |
| TC-008 | Neutral forgot-password answer | P2 | FR-005 | automation, regression |
| TC-009 | Used link | P2 | FR-004 | automation |
| TC-010 | New-password page without a link | P2 | FR-006 | automation |
| TC-011 | Google hidden when not configured | P2 | US4, FR-011 | automation |
| TC-012 | Signed-in portfolio is unavailable | P3 | FR-013 | none |

## Test cases

### TC-001: Sign up, verify through the inbox, land signed in

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-up
- **Source:** US1, FR-001, FR-004
- **Objective:** Sign up, verify through the inbox, land signed in.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-up | new example.com address, 8+ character password | Check-your-email message |
| 2 | Open the link in the local inbox | N/A | Signed in on the home page with a verified note |

**Expected Result (overall):** Sign up, verify through the inbox, land signed in.

### TC-002: Return to the same card after sign-up

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-up
- **Source:** FR-007
- **Objective:** Return to the same card after sign-up.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a card signed out and choose sign up | N/A | Sign-up page with the return path |
| 2 | Sign up and open the email link in the same browser | N/A | Signed in on that card |

**Expected Result (overall):** Return to the same card after sign-up.

### TC-003: Sign in and sign out

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-in
- **Source:** US2
- **Objective:** Sign in and sign out.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in | verified account | Portfolio page, account menu shows the email |
| 2 | Sign out | N/A | Home page, signed out |

**Expected Result (overall):** Sign in and sign out.

### TC-004: Unverified account cannot sign in

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-in
- **Source:** FR-003
- **Objective:** Unverified account cannot sign in.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign in before verifying | correct password | 'Verify your email first' and a resend button |

**Expected Result (overall):** Unverified account cannot sign in.

### TC-005: Reset the password

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-in
- **Source:** US3, FR-006
- **Objective:** Reset the password.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Request a reset | account email | Neutral answer |
| 2 | Open the emailed link | N/A | New-password form |
| 3 | Save a new password | 8+ characters | Sign-in page with 'Password changed' |
| 4 | Sign in with the new password | N/A | Signed in |

**Expected Result (overall):** Reset the password.

### TC-006: Used email, other letter case

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-up
- **Source:** FR-001
- **Objective:** Used email, other letter case.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up again | same email in capitals | 'This email is already in use.' |

**Expected Result (overall):** Used email, other letter case.

### TC-007: Short password

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser flow; not a release risk
- **Source:** FR-002
- **Objective:** Short password.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up | 7 characters | 'Use at least 8 characters.' |

**Expected Result (overall):** Short password.

### TC-008: Neutral forgot-password answer

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** browser flow; core access rule, kept in regression
- **Regression folder:** regression/sign-in
- **Source:** FR-005
- **Objective:** Neutral forgot-password answer.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Request a reset | unknown address | Same answer as for a known address |

**Expected Result (overall):** Neutral forgot-password answer.

### TC-009: Used link

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser flow; not a release risk
- **Source:** FR-004
- **Objective:** Used link.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a verification link twice | N/A | Second time: link-expired message |

**Expected Result (overall):** Used link.

### TC-010: New-password page without a link

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser flow; not a release risk
- **Source:** FR-006
- **Objective:** New-password page without a link.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /reset-password | N/A | Forgot-password page with the invalid-link message |

**Expected Result (overall):** New-password page without a link.

### TC-011: Google hidden when not configured

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser flow; not a release risk
- **Source:** US4, FR-011
- **Objective:** Google hidden when not configured.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /sign-in | no Google client | No Google button |

**Expected Result (overall):** Google hidden when not configured.

### TC-012: Signed-in portfolio is unavailable

- **Priority:** P3
- **Labels:** none
- **Label reason:** temporary behaviour
- **Source:** FR-013
- **Objective:** Signed-in portfolio is unavailable.
- **Preconditions:** local app, database and inbox running

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /portfolio signed in | N/A | 'Your portfolios are unavailable right now.' |

**Expected Result (overall):** Signed-in portfolio is unavailable.

## Not covered or unclear

- Google sign-in end to end (needs the owner's Google client), FR-008 to FR-010 and FR-012: covered by Vitest and pgTAP, not browser cases.
