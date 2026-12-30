# SCRUM-147: Code parts for the switch to the host - Test Cases

- **Source:** specs/SCRUM-147-r2-cloudflare-sentry-switch/spec.md
- **Generated:** 2026-12-26
- **Total:** 11 test cases (P1: 5, P2: 4, P3: 2)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Page view carries only the path | P1 | US1-1, FR-002 | none |
| TC-002 | Actions send their name only | P1 | US1-2 | none |
| TC-003 | Nothing sent without a website ID | P1 | US1-3 | none |
| TC-004 | Visitor address behind Cloudflare | P1 | US2-1 | none |
| TC-005 | Cloudflare header ignored without the secret | P1 | US2-2 | none |
| TC-006 | Page works when analytics fails | P2 | US1-4 | none |
| TC-007 | Privacy page names Umami | P2 | US1-5, FR-005 | none |
| TC-008 | Error environment label | P2 | US3-1, US3-2 | none |
| TC-009 | Owner switch steps are complete | P2 | US4-1, US4-2 | none |
| TC-010 | Missing Cloudflare header falls back | P3 | US2-3, Edge case | none |
| TC-011 | Blank website ID counts as unset | P3 | Edge case: spaces or empty | none |

## Test cases

### TC-001: Page view carries only the path

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US1-1, FR-002
- **Objective:** Page view carries only the path.
- **Preconditions:** Website ID set in the build

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a collection page | N/A | One event with website, host, path with `:id`, screen, language; no title, referrer or query |

**Expected Result (overall):** One event with website, host, path with `:id`, screen, language; no title, referrer or query.

### TC-002: Actions send their name only

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US1-2
- **Objective:** Actions send their name only.
- **Preconditions:** Website ID set; signed in for add

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search, add a card, sign up | N/A | Events `search`, `add`, `sign_up` with no search text, card or account data |

**Expected Result (overall):** Events `search`, `add`, `sign_up` with no search text, card or account data.

### TC-003: Nothing sent without a website ID

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US1-3
- **Objective:** Nothing sent without a website ID.
- **Preconditions:** No website ID

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Browse and search | N/A | No request to the analytics service |

**Expected Result (overall):** No request to the analytics service.

### TC-004: Visitor address behind Cloudflare

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US2-1
- **Objective:** Visitor address behind Cloudflare.
- **Preconditions:** `CF_ORIGIN_SECRET` set and sent

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Two visitors with different `CF-Connecting-IP` and the same `x-forwarded-for` | N/A | Each has its own limit |

**Expected Result (overall):** Each has its own limit.

### TC-005: Cloudflare header ignored without the secret

- **Priority:** P1
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US2-2
- **Objective:** Cloudflare header ignored without the secret.
- **Preconditions:** No secret, or a wrong one

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a `CF-Connecting-IP` header | N/A | Limits use the last `x-forwarded-for` entry |

**Expected Result (overall):** Limits use the last `x-forwarded-for` entry.

### TC-006: Page works when analytics fails

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US1-4
- **Objective:** Page works when analytics fails.
- **Preconditions:** Analytics address blocked

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Search and open a page | N/A | The page behaves as before |

**Expected Result (overall):** The page behaves as before.

### TC-007: Privacy page names Umami

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US1-5, FR-005
- **Objective:** Privacy page names Umami.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /privacy | N/A | Umami is named, with what it receives and that it sets no cookie |

**Expected Result (overall):** Umami is named, with what it receives and that it sets no cookie.

### TC-008: Error environment label

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US3-1, US3-2
- **Objective:** Error environment label.
- **Preconditions:** DSN set

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Build with and without `APP_ENV=production` | N/A | Reports say `production`; without it, today's label |

**Expected Result (overall):** Reports say `production`; without it, today's label.

### TC-009: Owner switch steps are complete

- **Priority:** P2
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US4-1, US4-2
- **Objective:** Owner switch steps are complete.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the steps file | N/A | All parts in order; no data reload; no secret asked for in chat or the repository |

**Expected Result (overall):** All parts in order; no data reload; no secret asked for in chat or the repository.

### TC-010: Missing Cloudflare header falls back

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** US2-3, Edge case
- **Objective:** Missing Cloudflare header falls back.
- **Preconditions:** Secret set and sent

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send no or an empty header | N/A | The last `x-forwarded-for` entry is used |

**Expected Result (overall):** The last `x-forwarded-for` entry is used.

### TC-011: Blank website ID counts as unset

- **Priority:** P3
- **Labels:** none
- **Label reason:** needs build or server settings the browser suite does not set; not regression-labelled, unit tests cover the code.
- **Source:** Edge case: spaces or empty
- **Objective:** Blank website ID counts as unset.
- **Preconditions:** ID is spaces

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Browse | N/A | Nothing is sent |

**Expected Result (overall):** Nothing is sent.

---

## Not covered or unclear

- R2, Cloudflare, DNS, speed from Vietnam and the 360px check on the real domain: owner work, outside this run (owner answer).
