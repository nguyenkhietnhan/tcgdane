# SCRUM-170: Switch app.tcgdane.com to Vibe Host and measure - Test Cases

- **Source:** specs/SCRUM-170-switch-app-domain/spec.md
- **Generated:** 2027-01-01
- **Total:** 8 test cases (P1: 3, P2: 3, P3: 2)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Catalog pages open on the real domain | P1 | AC-1.1 | none |
| TC-002 | Email sign-up and sign-in work | P1 | AC-1.2 | none |
| TC-003 | Rollback restores the old app | P1 | AC-1.4 | none |
| TC-004 | No missing origin secret warning | P2 | AC-1.3 | none |
| TC-005 | Pages answer within 1 second from Vietnam | P2 | AC-2.1 | none |
| TC-006 | 360px layout on the real domain | P2 | AC-2.2 | none |
| TC-007 | Missing certificate keeps the record unproxied | P3 | Edge case: no certificate yet | none |
| TC-008 | Sentry errors are labelled production | P3 | Edge case: Sentry error | none |

## Test cases

### TC-001: Catalog pages open on the real domain

- **Priority:** P1
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-1.1
- **Objective:** Check that catalog pages open on the real domain.
- **Preconditions:** Switch done

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open https://app.tcgdane.com/, /sets, /explore and a card page | N/A | Each answers 200 from the new host through Cloudflare, with no redirect loop and images from images.tcgdane.com |

**Expected Result (overall):** Each answers 200 from the new host through Cloudflare, with no redirect loop and images from images.tcgdane.com.

### TC-002: Email sign-up and sign-in work

- **Priority:** P1
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-1.2
- **Objective:** Check that email sign-up and sign-in work.
- **Preconditions:** An address that is not the mail account's

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up, open the emailed link, sign in | N/A | The collector is signed in |

**Expected Result (overall):** The collector is signed in.

### TC-003: Rollback restores the old app

- **Priority:** P1
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-1.4
- **Objective:** Check that rollback restores the old app.
- **Preconditions:** The old record is written down

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Restore CNAME app -> 289ea5820f5b1c9a.vercel-dns-017.com, DNS only, TTL 300 (only if a check fails) | N/A | The old app serves the domain again |

**Expected Result (overall):** The old app serves the domain again.

### TC-004: No missing origin secret warning

- **Priority:** P2
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-1.3
- **Objective:** Check that no missing origin secret warning.
- **Preconditions:** Switch done with the proxy on

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter one wrong password, then read the website log | N/A | No 'CF_ORIGIN_SECRET is set, but a request from Cloudflare did not carry it' line |

**Expected Result (overall):** No 'CF_ORIGIN_SECRET is set, but a request from Cloudflare did not carry it' line.

### TC-005: Pages answer within 1 second from Vietnam

- **Priority:** P2
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-2.1
- **Objective:** Check that pages answer within 1 second from Vietnam.
- **Preconditions:** A computer in Vietnam

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Time /, /sets, one set page and one card page | N/A | Each under 1 second; tool, numbers and date recorded in planning/acceptance/ |

**Expected Result (overall):** Each under 1 second; tool, numbers and date recorded in planning/acceptance/.

### TC-006: 360px layout on the real domain

- **Priority:** P2
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** AC-2.2
- **Objective:** Check that 360px layout on the real domain.
- **Preconditions:** Viewport 360px wide

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the same four pages | N/A | Nothing is cut off and there is no sideways scrolling |

**Expected Result (overall):** Nothing is cut off and there is no sideways scrolling.

### TC-007: Missing certificate keeps the record unproxied

- **Priority:** P3
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** Edge case: no certificate yet
- **Objective:** Check that missing certificate keeps the record unproxied.
- **Preconditions:** Record just changed

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Check the certificate before turning the proxy on | N/A | The proxy is turned on only after the host serves a valid certificate |

**Expected Result (overall):** The proxy is turned on only after the host serves a valid certificate.

### TC-008: Sentry errors are labelled production

- **Priority:** P3
- **Labels:** none
- **Label reason:** one-off check of the live domain (dashboards, mailbox, host log or location); not for Playwright or the regression suite.
- **Source:** Edge case: Sentry error
- **Objective:** Check that sentry errors are labelled production.
- **Preconditions:** An error appears after the switch

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open it in Sentry | N/A | Its environment is production |

**Expected Result (overall):** Its environment is production.

---

## Not covered or unclear

- Removing test.tcgdane.com and fixing the guide's ticket name (FR-008, FR-009) are chores, not test targets.
