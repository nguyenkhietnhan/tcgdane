# SCRUM-154: Terms, privacy and takedown pages - Test Cases

- **Source:** specs/SCRUM-154-legal-pages/spec.md
- **Generated:** 2026-12-26
- **Total:** 8 test cases (P1: 3, P2: 3, P3: 2)
- **Labels:** automation: 7, regression: 4

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Read the terms and privacy policy from the footer while signed out | P1 | AC: US1-1, FR-001, FR-003 | automation, regression |
| TC-002 | Signed-in collector reaches the legal pages | P1 | US1-1 | automation |
| TC-003 | Takedown contact from the footer and /contact | P1 | US2-1, US2-2, FR-002, FR-007 | automation, regression |
| TC-004 | Sign-up page links to the terms and privacy policy | P2 | US1-3, FR-005 | automation, regression |
| TC-005 | Terms link to the takedown page | P2 | US2-3 | automation |
| TC-006 | Legal pages fit a narrow and a wide screen | P2 | US1-2, SC-002, Edge case: bottom bar | automation, regression |
| TC-007 | Breadcrumb names each page | P3 | FR-006 | automation |
| TC-008 | Pages stay readable without the database | P3 | Edge case: database unavailable | none |

## Test cases

### TC-001: Read the terms and privacy policy from the footer while signed out

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** visible in the browser; stable public behaviour worth re-running.
- **Regression folder:** regression/legal
- **Source:** AC: US1-1, FR-001, FR-003
- **Objective:** Verify: read the terms and privacy policy from the footer while signed out.
- **Preconditions:** Signed out, the app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | Footer shows Terms of use, Privacy policy and Takedown and contact |
| 2 | Follow Terms of use | N/A | The terms page shows the owner's text, last updated 26 December 2026 |
| 3 | Follow Privacy policy in the footer | N/A | The privacy page shows the owner's text with the same date |

**Expected Result (overall):** The privacy page shows the owner's text with the same date.

### TC-002: Signed-in collector reaches the legal pages

- **Priority:** P1
- **Labels:** automation
- **Label reason:** visible in the browser; not worth a place in the regression suite.
- **Source:** US1-1
- **Objective:** Verify: signed-in collector reaches the legal pages.
- **Preconditions:** Signed in with a verified account.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Portfolio | N/A | Footer links are shown |
| 2 | Follow each of the three footer links | N/A | Each page opens without a sign-in prompt |

**Expected Result (overall):** Each page opens without a sign-in prompt.

### TC-003: Takedown contact from the footer and /contact

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** visible in the browser; stable public behaviour worth re-running.
- **Regression folder:** regression/legal
- **Source:** US2-1, US2-2, FR-002, FR-007
- **Objective:** Verify: takedown contact from the footer and /contact.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Follow Takedown and contact in the footer | N/A | The page shows the owner's text and contact@tcgdane.com as an email link |
| 2 | Open the /contact address | /contact | The takedown page is shown |

**Expected Result (overall):** The takedown page is shown.

### TC-004: Sign-up page links to the terms and privacy policy

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** visible in the browser; stable public behaviour worth re-running.
- **Regression folder:** regression/sign-up
- **Source:** US1-3, FR-005
- **Objective:** Verify: sign-up page links to the terms and privacy policy.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the sign-up page | N/A | Links to the terms and the privacy policy are under the form, with no added consent wording |

**Expected Result (overall):** Links to the terms and the privacy policy are under the form, with no added consent wording.

### TC-005: Terms link to the takedown page

- **Priority:** P2
- **Labels:** automation
- **Label reason:** visible in the browser; not worth a place in the regression suite.
- **Source:** US2-3
- **Objective:** Verify: terms link to the takedown page.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the terms and follow the link in Takedown requests | N/A | The takedown page opens |

**Expected Result (overall):** The takedown page opens.

### TC-006: Legal pages fit a narrow and a wide screen

- **Priority:** P2
- **Labels:** automation, regression
- **Label reason:** visible in the browser; stable public behaviour worth re-running.
- **Regression folder:** regression/legal
- **Source:** US1-2, SC-002, Edge case: bottom bar
- **Objective:** Verify: legal pages fit a narrow and a wide screen.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open each of the three pages | 360px wide | No sideways scrolling |
| 2 | Scroll to the end | 360px wide | The footer links are visible above the bottom bar |
| 3 | Open each page again | 1440px wide | No sideways scrolling |

**Expected Result (overall):** No sideways scrolling.

### TC-007: Breadcrumb names each page

- **Priority:** P3
- **Labels:** automation
- **Label reason:** visible in the browser; not worth a place in the regression suite.
- **Source:** FR-006
- **Objective:** Verify: breadcrumb names each page.
- **Preconditions:** Signed out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open each of the three pages | N/A | The breadcrumb names the page |

**Expected Result (overall):** The breadcrumb names the page.

### TC-008: Pages stay readable without the database

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs the database stopped, which the browser cannot do; not worth a place in the regression suite.
- **Source:** Edge case: database unavailable
- **Objective:** Verify: pages stay readable without the database.
- **Preconditions:** The database is stopped.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open each of the three pages | N/A | The text is shown |

**Expected Result (overall):** The text is shown.

---

## Not covered or unclear

- The **[CHECK]** items in the owner's draft (lawyer review, reply times, age, provider list): outside this ticket.
