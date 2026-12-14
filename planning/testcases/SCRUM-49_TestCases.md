# SCRUM-49: Fix home page prerender error and pin Node version - Test Cases

- **Source:** specs/SCRUM-49-fix-home-prerender-date-now/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-49)
- **Generated:** 2026-12-14
- **Total:** 7 test cases (P1: 3, P2: 2, P3: 2)
- **Labels:** automation: 2, regression: 2

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Production build logs no Date.now() prerender error | P1 | US1 AC-1, FR-002 | none |
| TC-002 | Signed-out visitor sees the home page and signed-out menu | P1 | US1 AC-2 | automation, regression |
| TC-003 | Signed-in user sees their email in the top bar on the home page | P1 | US1 AC-3 | automation, regression |
| TC-004 | Home page loads with the signed-out menu when authentication is unavailable | P2 | US1 AC-4, Edge case: failed session read | none |
| TC-005 | Node engine is 24.x in all three package files | P2 | US2 AC-1, FR-005 | none |
| TC-006 | Install, lint, type check and tests pass on Node 24 | P3 | US2 AC-2, SC-002 | none |
| TC-007 | Other pages that share the top bar log no prerender error | P3 | Edge case: other pages | none |

## Test cases

### TC-001: Production build logs no Date.now() prerender error

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, the result is read from build and server logs, not the browser; regression: no, a one-off check of the fix (the build itself guards it in CI).
- **Source:** US1 AC-1 (no "unstable value Date.now()" error when the home page is prepared), FR-002
- **Objective:** Confirm the home page is prepared without the reported error.
- **Preconditions:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set as in production.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm run build` from the repository root | N/A | Build finishes; output has no "unstable value `Date.now()`" text |
| 2 | Run `npm run start -w @tcgdane/web` and open `/` | N/A | Page loads; server log has no such error |

**Expected Result (overall):** No "unstable value Date.now() while prerendering" error appears for `/`.

---

### TC-002: Signed-out visitor sees the home page and signed-out menu

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: browser-only steps with visible results; regression: the account menu is shown on every page and the fix touches it.
- **Regression folder:** regression/guest-access
- **Source:** US1 AC-2
- **Objective:** A guest sees the page content and the signed-out account menu.
- **Preconditions:** Not signed in (fresh browser context).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/` | N/A | Home page heading and description are shown |
| 2 | Look at the account menu in the top bar | N/A | Sign-in and sign-up links are shown; no email is shown |

**Expected Result (overall):** The home page content and the signed-out account menu are shown.

---

### TC-003: Signed-in user sees their email in the top bar on the home page

- **Priority:** P1
- **Labels:** automation, regression
- **Label reason:** automation: sign-in and the menu are visible in the browser (as the existing signed-in portfolio spec does); regression: protects the signed-in menu from this change.
- **Regression folder:** regression/guest-access
- **Source:** US1 AC-3
- **Objective:** A signed-in user sees their email in the account menu.
- **Preconditions:** A verified account exists; the user is signed in.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/` | N/A | Home page is shown |
| 2 | Look at the account menu | N/A | The account's email and a sign-out button are shown |

**Expected Result (overall):** The top bar shows the signed-in user's email on `/`.

---

### TC-004: Home page loads with the signed-out menu when authentication is unavailable

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, making the authentication service missing or unreachable cannot be done from the browser; regression: no, covered by this one-off check.
- **Source:** US1 AC-4; Edge case: a failed session read must never block the page
- **Objective:** A failed session read does not break the page.
- **Preconditions:** App running with the Supabase variables unset (or pointing to an unreachable address).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/` | N/A | Page loads with its content |
| 2 | Look at the account menu | N/A | Signed-out menu is shown |

**Expected Result (overall):** The page loads and shows the signed-out menu.

---

### TC-005: Node engine is 24.x in all three package files

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, it reads files, not a browser; regression: no, one-off configuration check.
- **Source:** US2 AC-1, FR-005
- **Objective:** The Node engine is pinned.
- **Preconditions:** Repository checked out.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read `engines.node` in the root `package.json` | N/A | `24.x` |
| 2 | Read `engines.node` in `apps/web/package.json` | N/A | `24.x` |
| 3 | Read `engines.node` in `e2e/web/package.json` | N/A | `24.x` |

**Expected Result (overall):** All three files say `24.x`.

---

### TC-006: Install, lint, type check and tests pass on Node 24

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, command-line checks; regression: no, CI already runs them on every pull request.
- **Source:** US2 AC-2; SC-002
- **Objective:** The pin breaks nothing.
- **Preconditions:** Node 24 installed.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run `npm ci` | N/A | Succeeds with no engine warning |
| 2 | Run `npm run lint`, `npm run typecheck`, `npm test` | N/A | All pass |

**Expected Result (overall):** All commands pass on Node 24.

---

### TC-007: Other pages that share the top bar log no prerender error

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: no, the result is read from logs; regression: no, one-off check.
- **Source:** Edge case: the same error may occur on other pages
- **Objective:** The fix covers every page, not only `/`.
- **Preconditions:** Production build running as in TC-001.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `/sets`, a set page, a card page, `/explore` and `/portfolio` | N/A | Each page loads |
| 2 | Check the build and server logs | N/A | No "unstable value `Date.now()`" error for any route |

**Expected Result (overall):** No page logs the prerender error.

---

## Not covered or unclear

- SC-001 (zero errors in production logs over a day) and SC-003 (no Node warning on Vercel): need the deployed site; manual owner check after deploy.
- Edge case "the error may already be gone on current code": a note, not a testable requirement.
