# Jira archive: project SCRUM, saved 2026-12-21

92 issues, saved before they were deleted from Jira. Descriptions and comments only; change history, worklogs and attachment files are not in this file.

---

## SCRUM-4: Subtask 2.1

- Type: Subtask; status: Backlog; priority: -
- Parent: -
- Labels: -
- Created: 2026-12-06T22:31+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

(none)

---

## SCRUM-5: Foundation and DevOps

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP0
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP0. PRD ref: 12.1 week 1

---

## SCRUM-6: Auth

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP1
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP1. PRD ref: E1

---

## SCRUM-7: Catalog and Search

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP2
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP2. PRD ref: E2

---

## SCRUM-8: Portfolio Management

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP3
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP3. PRD ref: E3

---

## SCRUM-9: Pricing and Market Data

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP5
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP5. PRD ref: E5, 16

---

## SCRUM-10: Dashboard and Analytics

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP6
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP6. PRD ref: E6

---

## SCRUM-11: Settings and Compliance

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EP10
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EP10. PRD ref: E10, 7

---

## SCRUM-12: Quality and Launch

- Type: Epic; status: Backlog; priority: Medium
- Parent: -
- Labels: EPQ
- Created: 2026-12-07T01:47+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}

### Description

EPQ. PRD ref: 12.1 weeks 7-8

---

## SCRUM-13: F-01 Repo, CI/CD, hosting

- Type: Story; status: Done; priority: High
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Must
- Created: 2026-12-07T01:47+0700; resolved: 2026-12-11T01:10+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":4,"name":"Sprint 0","state":"closed","boardId":1,"goal":"A deployed empty app, a schema, and a decided price source.","startDate":"2026-12-06T17:00Z","endDate":"2026-12-13T17:00Z","completeDate":"2026-12-11T18:05Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: blocks SCRUM-14
- Link: blocks SCRUM-16

### Description

As the owner, I want automated deploys so every change reaches a preview.

Acceptance criteria:

* Push to main deploys to production on free tiers. Pull requests get preview URLs.
* CI runs lint, type check and tests. Secrets live in environment variables.



### Comment, Nhan NGUYEN Khiet, 2026-12-10T17:11+0700

**BLOCKED: waiting for F-04 (SCRUM-16) before this can be set to Done.**

All delivery work is merged and verified:

* Push to `main` deploys to production at https://tcgdane.vercel.app (about 50 s after merge). Pull requests get their own preview URL.
* CI runs lint, type check and tests on every pull request and push to `main`. A broken build fails the preview and CI, and production stays up.
* Secrets live in environment variables only. `.env.example` lists names, `.env.local` is gitignored, and the history has no secret values.
* Vercel is on the free Hobby plan (confirmed by the owner). GitHub is on the free plan.

Remaining: the Definition of Done requires Sentry, which cannot be checked until F-04 (SCRUM-16) adds it. Move SCRUM-13 to Done once F-04 is done.

---

## SCRUM-14: F-02 Database schema v1

- Type: Story; status: Done; priority: High
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Must
- Created: 2026-12-07T01:47+0700; resolved: 2026-12-11T13:45+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":4,"name":"Sprint 0","state":"closed","boardId":1,"goal":"A deployed empty app, a schema, and a decided price source.","startDate":"2026-12-06T17:00Z","endDate":"2026-12-13T17:00Z","completeDate":"2026-12-11T18:05Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-13
- Link: relates to SCRUM-18
- Link: relates to SCRUM-21

### Description

As the owner, I want a game-agnostic schema so more games can be added later.

Acceptance criteria:

* Tables: game, set, product, variant, price_point (with `source`), portfolio, holding, watch, user profile (with `plan` field).
* Migrations are versioned. Row-level security isolates each user's data.



### Comment, Nhan NGUYEN Khiet, 2026-12-11T09:28+0700

**Decision: currency of user-entered amounts** (cost per unit, price override)

* Store both USD and VND, plus the currency the user typed.
* The holding has a purchase date, defaulting to today. The amount is converted at that date's FX rate, in either direction. Later rate changes do not alter the stored amounts.
* A price override uses the rate of the day it is set.
* Editing the amount or the purchase date converts again.
* Example: 500,000 VND bought on 2025-01-01 at 24,000 is stored as 500,000 VND and 20.83 USD, whenever it is entered.

Effect on this ticket: the holding table needs a purchase date, the entered currency, and USD and VND amount columns for cost and for the override. Historical FX rates are added to SCRUM-27 (P-03). The constitution (principle V) is amended in the repo to v1.1.0, not yet committed.

### Comment, Nhan NGUYEN Khiet, 2026-12-11T09:31+0700

**Decision: several holdings per card**

A portfolio can have more than one holding row for the same variant when the purchase date, the cost or the condition differs. The holding table must therefore not be unique on (portfolio, variant) or (portfolio, variant, condition). Merging quantity when all of these match is handled in SCRUM-31 (H-02).

---

## SCRUM-15: F-03 Spike: price source decision (D18)

- Type: Story; status: Done; priority: High
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Must
- Created: 2026-12-07T01:47+0700; resolved: 2026-12-11T02:25+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":4,"name":"Sprint 0","state":"closed","boardId":1,"goal":"A deployed empty app, a schema, and a decided price source.","startDate":"2026-12-06T17:00Z","endDate":"2026-12-13T17:00Z","completeDate":"2026-12-11T18:05Z"}]},"Story point estimate":{"id":"customfield_10016","value":2}}
- Link: blocks SCRUM-21
- Link: blocks SCRUM-25
- Link: blocks SCRUM-46

### Description

As the owner, I want to know what the free source allows.

Acceptance criteria:

* Written decision on D18 with: caching and display terms, rate limits, sealed and graded coverage, free-tier limits.
* Fallback source named if terms are unsuitable.



---

## SCRUM-16: F-04 App shell, nav, Sentry

- Type: Story; status: Done; priority: High
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Must
- Created: 2026-12-07T01:47+0700; resolved: 2026-12-11T01:10+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":4,"name":"Sprint 0","state":"closed","boardId":1,"goal":"A deployed empty app, a schema, and a decided price source.","startDate":"2026-12-06T17:00Z","endDate":"2026-12-13T17:00Z","completeDate":"2026-12-11T18:05Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-13
- Link: relates to SCRUM-18
- Link: blocks SCRUM-27

### Description

As a user, I want consistent navigation.

Acceptance criteria:

* Top bar: Explore, Sets, Portfolio, search, currency selector, account menu. Responsive. English only.
* Sentry captures client and server errors. Loading, empty and error states exist as shared components.



---

## SCRUM-17: F-05 Board, DoD, backlog setup

- Type: Story; status: Done; priority: High
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Must
- Created: 2026-12-07T01:47+0700; resolved: 2026-12-12T00:35+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":4,"name":"Sprint 0","state":"closed","boardId":1,"goal":"A deployed empty app, a schema, and a decided price source.","startDate":"2026-12-06T17:00Z","endDate":"2026-12-13T17:00Z","completeDate":"2026-12-11T18:05Z"}]},"Story point estimate":{"id":"customfield_10016","value":1}}

### Description

Board has the 6 columns. All stories exist with acceptance criteria and points. DoD is written down.

### Comment, Nhan NGUYEN Khiet, 2026-12-12T00:33+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/16

Adds planning/definition-of-done.md (linked from README, CLAUDE.md and the sprint plan) and a plan-versus-CSV test. All 34 Jira stories already matched the plan, so Jira was not edited.

### Comment, Nhan NGUYEN Khiet, 2026-12-12T00:35+0700

Code review passed. Looks good to me. Merged: https://github.com/nguyenkhietnhan/tcgdane/pull/16

For the tester: no manual steps are left. Open planning/definition-of-done.md and follow its link from README.md, CLAUDE.md and the sprint plan. Non-blocking: the DoD page and the CLAUDE.md line say the new test also checks story status, but it checks only story, sprint, points and dependencies. SCRUM-4 "Subtask 2.1" is a stray issue left alone; delete it if you agree.

---

## SCRUM-18: A-01 Email sign-up, verification, default Main

- Type: Story; status: Done; priority: High
- Parent: SCRUM-6 Auth
- Labels: EP1, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-12T09:18+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: relates to SCRUM-14
- Link: relates to SCRUM-16
- Link: blocks SCRUM-19
- Link: blocks SCRUM-30
- Link: blocks SCRUM-42

### Description

As a visitor, I want to create an account so my collection is saved.

Acceptance criteria:

* Sign-up with email and password. A verification email is sent and unverified users cannot save data.
* A default portfolio "Main" is created automatically. Errors are shown for a duplicate email and weak password.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Create an account (Priority: P1)

A visitor opens the sign-up page, enters an email address and a password, and submits. They are told to check their email for a verification message.

**Acceptance Scenarios**:

1. **Given** a visitor with an unused email, **When** they submit a valid email and a password of at least 8 characters, **Then** an account is created, a verification email is sent, and the page tells them to check their email.
2. **Given** an email that already has an account, **When** a visitor submits it, **Then** they see an error that the email is already in use, and no second account or email is created.
3. **Given** a password shorter than 8 characters, **When** a visitor submits it, **Then** they see an error that the password is too weak, and no account is created.
4. **Given** an invalid email format, **When** a visitor submits, **Then** they see an error on the email field.
5. **Given** the service cannot be reached, **When** a visitor submits, **Then** they see a retryable error and the entered email is kept.

### User Story 2 - Verify the email address (Priority: P1)

A new user opens the link in the verification email. A result page says whether it worked. If the link has expired or was already used, the page says so and offers to send a new email.

**Acceptance Scenarios**:

1. **Given** a valid link, **When** the user opens it, **Then** the address is marked verified, the user is signed in, and lands on the home page with a confirmation message.
2. **Given** an expired or already used link, **When** the user opens it, **Then** the page says so and offers a way to request a new email.
3. **Given** a user who did not get the email, **When** they ask for it again, **Then** a new email is sent, and repeated requests within 60 seconds are refused with a message saying when they can try again.

### User Story 3 - Unverified users cannot save data (Priority: P1)

Until the address is verified, any attempt to save data (portfolios, holdings, watches) is refused, whatever the screen does.

**Acceptance Scenarios**:

1. **Given** an unverified user, **When** they try to create, change or delete a portfolio, holding or watch, **Then** the change is refused and nothing is stored.
2. **Given** a verified user, **When** they do the same, **Then** it works, for their own data only.

### User Story 4 - A default portfolio "Main" exists (Priority: P1)

Every new account has a portfolio named "Main" without the user doing anything.

**Acceptance Scenarios**:

1. **Given** a new sign-up, **When** the account is created, **Then** one portfolio named "Main" and one profile (free plan, USD) belong to it.
2. **Given** a failure while creating "Main", **When** sign-up runs, **Then** no account is left half-created.

### User Story 5 - Reach sign-up from the shell (Priority: P2)

The top bar's sign-in item, now shown as unavailable, leads to the sign-up page. Full sign-in stays in A-02.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the top bar or mobile menu, **Then** there is a visible link to sign up.

### Edge Cases

* Two sign-ups with the same email at the same moment: one succeeds, the other shows the duplicate error.
* Email addresses that differ only in letter case count as the same address.
* The user closes the tab before verifying: the account stays unverified and can request a new email.
* Password or email must never appear in error reports or logs.
* A verified user with no "Main" must not occur; the account and "Main" are created together.



### Comment, Nhan NGUYEN Khiet, 2026-12-12T09:16+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/18

Email sign-up, verification link, "Main" portfolio trigger and verified-only writes in the database. Hosted Supabase settings and migration are manual steps listed in the PR.

### Comment, Nhan NGUYEN Khiet, 2026-12-12T09:18+0700

Code review passed. Looks good to me. Pull request (not merged, waiting for QA): https://github.com/nguyenkhietnhan/tcgdane/pull/18, reviewed commit 177c46644ddf0b7f87dc96d8bdd8938d267cdc14.

Manual steps still to do (the tester needs them): on the hosted Supabase project turn on email confirmation, set minimum password 8 and email interval 60 seconds, set the site URL and redirect URLs, change the confirmation email link to the /auth/confirm one, apply the migration, and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel. Then run the end-to-end steps in specs/SCRUM-18-email-sign-up-verification-default-main/quickstart.md on the preview. Full list in the PR description.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T10:18+0700

Regression suite on dev passed (1 test in e2e/web/regression, 0 failures). Pull request https://github.com/nguyenkhietnhan/tcgdane/pull/28 merged dev into main without review, after all checks were green.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T10:53+0700

Playwright tests for SCRUM-18 added and merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/29. Playwright tests reviewed and passing (TC-008, TC-009, TC-013, in e2e/web/regression/sign-up/). Regression suite on dev: 4 passed, 0 failed. dev merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/30 (no review). Not automated: TC-001 to TC-007 (regression only) and TC-010-012, TC-014-018 (no label), because they need an inbox, database access or a way to break the service.

---

## SCRUM-19: A-02 Sign-in, sign-out, password reset

- Type: Story; status: Done; priority: High
- Parent: SCRUM-6 Auth
- Labels: EP1, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-14T04:49+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-18
- Link: blocks SCRUM-20
- Link: blocks SCRUM-39

### Description

As a user, I want to return to my data.

Acceptance criteria:

* Valid credentials land on the dashboard. A wrong password shows a clear error.
* Reset link by email works and expires. The session persists across reloads.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Sign in (Priority: P1)

A user with a verified account opens the sign-in page, enters their email and password, and submits. They arrive at the portfolio page, which is the dashboard until the real dashboard exists.

**Independent Test**: Sign in with a verified account; the portfolio page opens and the top bar shows the user as signed in.

**Acceptance Scenarios**:

1. **Given** a verified account, **When** the user submits the correct email and password, **Then** they land on the portfolio page, signed in.
2. **Given** a verified account, **When** the user submits a wrong password, **Then** they see one clear error saying the email or password is incorrect, and stay on the sign-in page with the email kept.
3. **Given** an email with no account, **When** the user submits it, **Then** they see the same error as for a wrong password, so the page does not reveal which emails have accounts.
4. **Given** an account whose email is not verified, **When** the user submits the correct credentials, **Then** they are not signed in and see a message to verify their email first, with a button to send the verification email again.
5. **Given** an empty or badly formed email, or an empty password, **When** the user submits, **Then** they see an error on that field.
6. **Given** the service cannot be reached, **When** the user submits, **Then** they see a retryable error and the entered email is kept.
7. **Given** a signed-in user, **When** they open the sign-in page, **Then** they are sent to the portfolio page.

### User Story 2 - Stay signed in (Priority: P1)

A signed-in user reloads the page or comes back later in the same browser and is still signed in.

**Independent Test**: Sign in, reload several pages, and confirm the user is still signed in each time.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they reload any page, **Then** they are still signed in and the top bar shows their account.
2. **Given** a user who closed and reopened the browser, **When** they return (a session has no fixed time limit and lasts until sign-out, a password reset or expiry by the auth service), **Then** they are still signed in.
3. **Given** a session that has expired or been ended, **When** the user opens a page, **Then** they are treated as signed out and no error is shown.

### User Story 3 - Sign out (Priority: P2)

A signed-in user opens the account menu and signs out. Their session ends and the app shows the signed-out state.

**Independent Test**: Sign in, choose sign out, reload; the user is signed out.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they choose sign out in the account menu, **Then** the session ends and they land on the home page signed out.
2. **Given** a signed-out user, **When** they use the browser's back button, **Then** no private data is shown without signing in again.

### User Story 4 - Reset a forgotten password (Priority: P1)

A user who forgot their password asks for a reset link by email, opens it, chooses a new password, and signs in with it.

**Independent Test**: Request a reset for a verified account, open the emailed link, set a new password, and sign in with it.

**Acceptance Scenarios**:

1. **Given** a user on the sign-in page, **When** they choose "forgot password" and enter their email, **Then** they see a neutral message that a link was sent if an account exists, and the same message appears for an email with no account.
2. **Given** a reset email, **When** the user opens the link within one hour, **Then** they see a form to set a new password.
3. **Given** the new-password form, **When** the user submits a password of at least 8 characters, **Then** the password changes, the user's other sessions end, and the user stays signed in on this browser and is sent to the portfolio page.
4. **Given** the new-password form, **When** the user submits a password shorter than 8 characters, **Then** they see the same weak-password error as sign-up and the link stays valid.
5. **Given** a reset link older than one hour, or one already used, **When** the user opens it, **Then** they see a clear message that the link is no longer valid and a way to request a new one.
6. **Given** a reset was requested less than a minute ago, **When** the user asks again, **Then** they see a short wait message instead of a second email.
7. **Given** the old password, **When** the reset has completed, **Then** signing in with the old password fails and the new password works.

### Edge Cases

* Wrong-password and unknown-email errors, and the reset request response, must not reveal whether an email has an account.
* A reset link opened while another user is signed in must act on the link's account, not the signed-in one.
* A reset link opened on a different browser than the one that asked for it still works.
* Repeated failed sign-ins show the same error each time; limiting attempts is left to the auth service's own limits.
* The user is told clearly when the email service is slow or fails; no account data is lost.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T04:46+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/26

Sign-in, sign-out and password reset with session refresh in a proxy; reset link via /auth/confirm (recovery). Test cases: planning/testcases/SCRUM-19_TestCases.md. Manual step for the owner: set up the recovery email template and site URL in the hosted Supabase project (see supabase/README.md).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T04:49+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/26, reviewed commit 556ca01c484936d5b4ddce896eed3d291596883a.

Five non-blocking findings are listed in the PR comment. Manual steps still to do (owner): paste the recovery email template, check the site URL and set the link lifetime in the hosted Supabase project (supabase/README.md); smoke test sign-in and reset on the preview.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T05:06+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/26. Playwright tests reviewed and passing (4 of 4 automated cases passed in CI).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T05:09+0700

Regression suite on dev passed (1 test, 0 failed). dev was merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/27 (all checks green).

Manual step for the owner: in the hosted Supabase project, paste the recovery email template (supabase/templates/recovery.html), check the site URL and set the link lifetime to 3600 seconds (supabase/README.md). Until then the hosted reset email does not work.

---

## SCRUM-20: A-03 Guest browsing with sign-in prompt

- Type: Story; status: Done; priority: High
- Parent: SCRUM-6 Auth
- Labels: EP1, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-14T12:31+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":2}}
- Link: is blocked by SCRUM-19
- Link: is blocked by SCRUM-22
- Link: relates to SCRUM-50

### Description

As a visitor, I want to browse before signing up.

Acceptance criteria:

* Catalog, search and prices are visible signed out. Add, watch and portfolio actions open a sign-in prompt and return to the item afterward.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Browse without an account (Priority: P1)

A visitor who is not signed in can open the home page, Explore, Sets and use the search box. Nothing in these areas asks them to sign in. Prices are shown signed out too, whenever a page displays them.

**Why this priority**: The product has to be tried before anyone signs up (PRD US-1.1).

**Independent Test**: In a fresh browser with no session, open `/`, `/explore` and `/sets`, and type a query in the search box. Pages load and results appear with no redirect to sign-in.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the home, Explore or Sets page, **Then** the page loads without a sign-in redirect.
2. **Given** a signed-out visitor, **When** they search for a card, **Then** results appear as for a signed-in user.
3. **Given** a signed-out visitor, **When** a page shows a price, **Then** the price is shown without sign-in. (Price displays arrive with later tickets; this ticket must not hide them from guests.)

### User Story 2 - Sign-in prompt for account actions (Priority: P1)

When a signed-out visitor uses an action that needs an account (add to portfolio, watch, open the portfolio), they see a sign-in prompt instead of the action. The prompt links to sign-in and sign-up.

**Why this priority**: This is the second half of the acceptance criterion.

**Independent Test**: Signed out, open `/portfolio` (and its navigation link). A sign-in prompt appears with links to sign in and sign up.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open the portfolio, **Then** a page-level sign-in prompt is shown, with links to sign in and sign up that carry the page they came from.
2. **Given** a signed-in user, **When** they open the portfolio, **Then** no prompt is shown.
3. **Given** a later ticket adds an add or watch action, **When** a guest uses it, **Then** the same prompt and return mechanism can be reused without changes to the sign-in flow.

### User Story 3 - Return to where the visitor was (Priority: P1)

After signing in from the prompt, the user lands back on the page they came from, for example the item they were looking at.

**Why this priority**: Without it, the prompt loses the visitor's place.

**Independent Test**: Signed out, open `/portfolio`, press Sign in, sign in with a verified account, and check the landing page is `/portfolio`.

**Acceptance Scenarios**:

1. **Given** a visitor sent to sign-in from a prompt, **When** they sign in, **Then** they land on the page they came from.
2. **Given** a visitor who chooses sign-up from the prompt, **When** they verify their email through the link in the same browser, **Then** they land on the page they came from; in another browser they land on the default page.
3. **Given** a signed-in user opens a sign-in link that has a valid return path, **When** the page loads, **Then** they are sent to that path.
4. **Given** a return path that is not an internal path (for example an address on another site, one starting with `//`, or containing a backslash), **When** the user signs in, **Then** the return path is ignored and they land on the default page.

### Edge Cases

* Return path missing, empty or too long: use the default landing page.
* Return path that points to a page that no longer exists: the user sees the normal not-found page.
* The visitor signs in with a wrong password: the error is shown and the return path is kept for the next attempt.
* The visitor requests a password reset or switches between sign-in and sign-up: the return path is kept.
* A signed-in user opens sign-in without a return path: unchanged behaviour (sent to the portfolio).



### Comment, Nhan NGUYEN Khiet, 2026-12-14T12:27+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/33

Adds the guest sign-in prompt on /portfolio and a validated return path through sign-in, sign-up and email verification. Test cases: planning/testcases/SCRUM-20_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T12:31+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/33, reviewed commit 6507e1a103080df62b30e735b8012d8043c9e970. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T12:43+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/33. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T12:46+0700

Regression suite on dev: 13 passed, 5 skipped locally (they need a local Supabase; the same specs passed in the CI e2e-web job against a real local Supabase). dev was merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/34

### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:19+0700

Follow-up ticket for the open item from the code review: SCRUM-50 (Improvement) - clear the return-to cookie when sign-up or sign-in has no return path.

---

## SCRUM-21: C-01 Pokemon catalog import

- Type: Story; status: Done; priority: High
- Parent: SCRUM-7 Catalog and Search
- Labels: EP2, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-13T00:22+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: relates to SCRUM-14
- Link: is blocked by SCRUM-15
- Link: blocks SCRUM-22
- Link: blocks SCRUM-23
- Link: blocks SCRUM-24
- Link: blocks SCRUM-25

### Description

As the owner, I want the full Pokémon catalog in my database.

Acceptance criteria:

* Sets, cards and images import via script. The import is idempotent and can be re-run for new sets.
* Each card has set, number, rarity and variants (Normal, Holofoil, Reverse Holofoil and others) as separate variant records.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Load the full catalog (Priority: P1)

The owner runs the import and the database then holds every Pokémon set and card from the catalog source (TCGdex, decided in D18), each with its set, number, rarity and image.

**Why this priority**: Search, sets browsing, card detail and price ingestion all need this data.

**Independent Test**: Run the import against an empty database and check that sets, cards, numbers, rarities and images are present and match the source.

**Acceptance Scenarios**:

1. **Given** an empty catalog, **When** the owner runs the import, **Then** every physical Pokémon set and each of its cards is stored with set, number, rarity and image.
2. **Given** a card the source has no image for, **When** the import runs, **Then** the card is still stored with an empty image address, and later screens show a placeholder.
3. **Given** a card the source has no rarity for, **When** the import runs, **Then** the card is stored with an empty rarity.
4. **Given** the run finishes, **When** the owner reads the output, **Then** it shows counts of sets, cards and variants added, updated and skipped.

### User Story 2 - Each finish is a separate variant (Priority: P1)

Each card has one variant record per finish (Normal, Holofoil, Reverse Holofoil and others), so later stories can price, hold and watch each finish separately.

**Why this priority**: Prices, holdings and watches attach to the variant (project rule), so the variants must exist from the start.

**Independent Test**: Import a card that comes in three finishes and check that three variant records exist for it, each carrying the source's identifiers.

**Acceptance Scenarios**:

1. **Given** a card with Normal, Holofoil and Reverse Holofoil finishes, **When** the import runs, **Then** three variant records exist for that card.
2. **Given** a card whose TCGplayer product ID is available only in one of the two places the source offers it, **When** the import runs, **Then** the variant still gets that ID.
3. **Given** a card with no TCGplayer product ID, **When** the import runs, **Then** its variants are stored with an empty product ID.

### User Story 3 - Re-run safely and pick up new sets (Priority: P1)

The owner can run the import again at any time. Nothing is duplicated, changed data is updated, and sets published since the last run are added.

**Why this priority**: New sets come out regularly and a failed run must be repeatable.

**Independent Test**: Run the import twice and compare row counts and content; then add a set to the source and run again.

**Acceptance Scenarios**:

1. **Given** a loaded catalog, **When** the import runs again with no source changes, **Then** no rows are added and no content changes.
2. **Given** a loaded catalog and a new set in the source, **When** the import runs, **Then** only the new set and its cards and variants are added.
3. **Given** a card whose rarity changed in the source, **When** the import runs, **Then** the stored card shows the new rarity.
4. **Given** a run that stopped halfway, **When** the import runs again, **Then** it completes the catalog with no duplicates.

### Edge Cases

* The source is unreachable or returns an error mid-run: the run reports the failure, ends with a failure status, and leaves no half-written card (each card is stored whole or not at all). A single failing card is skipped and listed; the rest continue.
* Digital-only sets (Pokémon TCG Pocket) are skipped.
* Sealed products are not imported (they come from a different source later, per D18).
* Only English cards are imported.
* Sets with weak identifier coverage (for example promo sets) import with whatever identifiers exist.
* The set's TCGplayer group ID is not available from this source and stays empty.
* Two cards in one set share a number: they stay separate cards.



### Comment, Nhan NGUYEN Khiet, 2026-12-13T00:12+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/23

Adds the `npm run import:catalog` script and two database functions that import Pokémon sets, cards and per-finish variants from TCGdex; re-runs change nothing. Test cases: `planning/testcases/SCRUM-21_TestCases.md` (19 cases).

Manual steps left: T019 (run the import twice against a full local stack) and T023 (apply the migration to the hosted database, then the full load).

### Comment, Nhan NGUYEN Khiet, 2026-12-13T00:16+0700

Code review round 1: 3 issues to fix. Pull request: https://github.com/nguyenkhietnhan/tcgdane/pull/23

1. A variant can get another finish's TCGplayer product ID (map.ts fallback).
2. A re-run can overwrite a stored product ID with null (import_catalog_card).
3. `--env-file` fails when `.env.local` is missing, so the script's own exit code 2 is never reached.

Moving back to In Progress to fix them.

### Comment, Nhan NGUYEN Khiet, 2026-12-13T00:19+0700

Pull request ready for code review (round 2): https://github.com/nguyenkhietnhan/tcgdane/pull/23

The three round 1 findings are fixed (product ID mix-up, null overwrite on re-run, `--env-file-if-exists`), with new Vitest and pgTAP cases. Test cases: `planning/testcases/SCRUM-21_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-13T00:22+0700

Code review passed. Looks good to me. Pull request (not merged, waiting for QA): https://github.com/nguyenkhietnhan/tcgdane/pull/23, reviewed commit 4345f965182f34fef31465e40cecdd50c3774e42

Manual steps still open for the tester and owner:

* T019: run `npm run import:catalog -- --set base1 --set sv03.5` twice against a local database with the full stack; the second run must report nothing added or updated (quickstart steps 4-6). Not done here because the local API image could not be pulled.
* T023 (owner only): apply the migration to the hosted database (`npx supabase db push --remote --dry-run`, then `--remote`) before running the script there, then run the full load (up to about 90 minutes).



### Comment, Nhan NGUYEN Khiet, 2026-12-14T04:04+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/23. No automation test cases, Playwright skipped. No regression specs exist under e2e/web/regression, so no regression suite was run; merging dev into main next.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T04:06+0700

dev merged into main via https://github.com/nguyenkhietnhan/tcgdane/pull/25 (CI green). No regression suite existed to run.

---

## SCRUM-22: C-02 Text search

- Type: Story; status: Done; priority: High
- Parent: SCRUM-7 Catalog and Search
- Labels: EP2, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-14T11:40+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: blocks SCRUM-20
- Link: is blocked by SCRUM-21
- Link: blocks SCRUM-29

### Description

As a user, I want to find cards by text.

Acceptance criteria:

* Results appear as the user types, with image, name, set, number and rarity. Search is under 500 ms at p95 on the free tier, measured on a test set.
* Empty query shows recent searches. No results shows a suggestion. Recent searches are stored.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Find a card by typing (Priority: P1)

A visitor or signed-in user types part of a card's name, set or number into the search box and sees matching cards update as they type. Each result shows the card image, name, set, number and rarity.

**Why this priority**: Search is the main way to reach a card; browsing sets (C-03), card pages (C-04), guest browsing (A-03) and prices in results (P-05) build on it.

**Independent Test**: With the imported catalog, type "pikachu" and check that matching cards appear with image, name, set, number and rarity, without pressing a submit button.

**Acceptance Scenarios**:

1. **Given** the catalog is loaded, **When** the user types at least 2 characters and pauses briefly, **Then** matching cards are listed, each with image, name, set, number and rarity.
2. **Given** results are shown, **When** the user keeps typing, **Then** the list updates to the new text and an older, slower answer never replaces a newer one.
3. **Given** a card has no image or no rarity, **When** it appears in results, **Then** a placeholder image is shown and the rarity is left blank, and the row still works.
4. **Given** the user is signed out, **When** they search, **Then** search works the same as when signed in.
5. **Given** a query that matches a card's name together with its number (for example "pikachu 025") or part of a name ("char"), or differs only in case or accents ("pokemon" and "Pokémon"), **When** the user searches, **Then** the matching cards are found.
6. **Given** results are loading, **When** the answer has not arrived, **Then** loading rows are shown; **Given** the search fails, **Then** an error with a retry action is shown.

### User Story 2 - Search stays fast (Priority: P1)

Results arrive quickly enough to feel instant while typing.

**Why this priority**: The ticket sets an explicit target: under 500 ms at p95 on the free tier.

**Independent Test**: Run a fixed list of 50 or more queries against the imported catalog many times and record the response time; p95 must be under 500 ms. The catalog size and the p50 and p95 are stated in the pull request.

**Acceptance Scenarios**:

1. **Given** the imported catalog and a fixed list of 50 or more queries, **When** each query is run repeatedly, **Then** the p95 server response time is under 500 ms.

### User Story 3 - Revisit recent searches (Priority: P2)

With an empty search box, the user sees the searches they made before and can tap one to run it again.

**Why this priority**: Saves retyping, but search works without it.

**Independent Test**: Search for two different terms, clear the box, and check both appear, newest first.

**Acceptance Scenarios**:

1. **Given** the user has searched before, **When** the search box is empty, **Then** recent searches are listed, newest first, and choosing one runs it.
2. **Given** the user searches for a term already in the list, **When** the list is shown again, **Then** the term appears once, at the top.
3. **Given** more than 10 searches, **When** the list is shown, **Then** only the latest 10 are kept.
4. **Given** recent searches exist, **When** the user chooses to clear them, **Then** the list is emptied.
5. **Given** the user reloads the page or comes back later in the same browser, **When** the box is empty, **Then** the recent searches are still there.
6. **Given** no searches were made yet, **When** the box is empty, **Then** a short empty state is shown.

### User Story 4 - Helpful answer when nothing matches (Priority: P2)

When no card matches, the user gets a suggestion on what to do next.

**Why this priority**: Prevents a dead end.

**Independent Test**: Search for "zzzzqx" and check that a tip and a link to browse sets appear.

**Acceptance Scenarios**:

1. **Given** a query with no matches, **When** the answer arrives, **Then** the user sees a tip ("Try a shorter name or check the spelling") and a link to browse sets.

### Edge Cases

* Empty or whitespace-only query: shows recent searches, not an error.
* Fewer than 2 characters: no search is run; recent searches stay visible.
* Very long input: cut to a maximum length; special characters (including `%` and `_`) are treated as plain text.
* Many matches: only the first 20 are shown, with no paging.
* Offline or service error: error state with retry; recent searches are still shown.
* Browser storage unavailable or full: search still works; recent searches are simply not kept.
* Card with no image (about 26% in the sample) or no rarity (about 16%): placeholder and blank, as above.
* A search is added to recent searches only when the user presses Enter or opens a result.
* Results appear in a panel under the top bar search box, on any page.
* A result's link target (the card page) is built in C-04; until then it may lead to a placeholder.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:27+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/31

Live search in the top bar over a new search_cards database function, with recent searches kept in the browser. Test cases: planning/testcases/SCRUM-22_TestCases.md. Manual step: run `npm run time:search` on a database with the imported catalog (pgTAP and timing could not run locally, no Docker).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:34+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/31, reviewed commit f0f2b97894288d7da6b12ba00cd750da7ead3529.

Manual step still to do: run `npm run time:search` on a database with the imported catalog and note catalog size, p50 and p95 (p95 must be under 500 ms).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:35+0700

Code review round 1: 1 issue to fix (an earlier "looks good" comment is superseded).

* SearchBox.tsx: the results panel closes on mousedown in Safari and Firefox on macOS, so clicks on results and recent searches do nothing there. Fix: keep focus in the search box on mousedown in the panel.

Pull request: https://github.com/nguyenkhietnhan/tcgdane/pull/31

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:36+0700

Pull request ready for code review again (round 1 fix pushed, commit eae4171): https://github.com/nguyenkhietnhan/tcgdane/pull/31. The search panel now keeps focus in the box on mouse press, so clicks work in Safari and Firefox on macOS. Test cases: planning/testcases/SCRUM-22_TestCases.md.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:40+0700

Code review passed (round 2). Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/31, reviewed commit eae41713fbe62bbd5338cb1eea8f78a46042feaf.

Manual step still to do: run `npm run time:search` on a database with the imported catalog and note catalog size, p50 and p95 (p95 must be under 500 ms).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:51+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/31. Playwright tests reviewed and passing (18 of 18 automated cases; CI 25 passed).

Manual step still open: run `npm run time:search` on a database with the imported catalog and record catalog size, p50 and p95 (p95 must be under 500 ms). It could not run here (no Docker or database).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T11:55+0700

Regression suite on dev: 10 passed, 1 skipped locally (TC-008 needs the Supabase service role key; it passed in CI). Pull request https://github.com/nguyenkhietnhan/tcgdane/pull/32 merged, so dev was merged into main (required checks green, no review).

---

## SCRUM-23: C-03 Sets browsing

- Type: Story; status: Done; priority: High
- Parent: SCRUM-7 Catalog and Search
- Labels: EP2, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-14T13:43+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-21
- Link: relates to SCRUM-51
- Link: relates to SCRUM-52
- Link: relates to SCRUM-53

### Description

As a user, I want to browse by set.

Acceptance criteria:

* Sets page lists sets by release date. A set page lists its cards. Pagination or infinite scroll works.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - See all sets, newest first (Priority: P1)

A visitor, signed in or not, opens the Sets page and sees every Pokémon set in the catalog, with the most recently released set first.

**Why this priority**: It is the entry point for browsing without a search query.

**Independent Test**: Open the Sets page with the catalog imported; the sets appear newest first and each one links to its own page.

**Acceptance Scenarios**:

1. **Given** the catalog has sets with different release dates, **When** a visitor opens the Sets page, **Then** the sets are listed from the newest release date to the oldest (across pages).
2. **Given** several sets share a release date, **When** the list is shown, **Then** they appear in alphabetical order of name.
3. **Given** a set has no release date, **When** the list is shown, **Then** it appears after all sets that have a date.
4. **Given** a visitor is not signed in, **When** they open the Sets page, **Then** they see the full list with no sign-in prompt.
5. **Given** the catalog has no sets, **When** a visitor opens the Sets page, **Then** they see an empty-state message.

### User Story 2 - See the cards of a set (Priority: P1)

A visitor opens a set and sees the cards in it, in card-number order, with image, name, number and rarity.

**Why this priority**: It is the point of browsing by set.

**Independent Test**: Open a set from the Sets page; its cards are listed in number order and each links to its card page.

**Acceptance Scenarios**:

1. **Given** a set with cards, **When** a visitor opens it, **Then** they see the set name, release date and the set's cards with image, name, number and rarity.
2. **Given** card numbers such as 2 and 10, **When** the cards are listed, **Then** 2 comes before 10.
3. **Given** a set that also has sealed products, **When** its cards are listed, **Then** only cards are shown.
4. **Given** a set with no cards, **When** a visitor opens it, **Then** they see an empty-state message.
5. **Given** a card in the list, **When** the visitor selects it, **Then** they go to that card's page.
6. **Given** a set code that does not exist, **When** a visitor opens its address, **Then** they see the "not found" page.

### User Story 3 - Move through long lists (Priority: P1)

A visitor can move through a set with many cards, and through the long list of sets, without loading everything at once.

**Why this priority**: Large sets have hundreds of cards; the acceptance criteria require that paging works.

**Independent Test**: Open a set with more cards than fit on one page; use the page controls to reach every card exactly once.

**Acceptance Scenarios**:

1. **Given** a set with more than 24 cards, **When** it is opened, **Then** the first 24 cards are shown with controls to go to the next and previous page.
2. **Given** the visitor is on page 2, **When** they copy the address and open it elsewhere, **Then** they land on page 2.
3. **Given** the visitor is on the last page, **When** they look at the controls, **Then** there is no next-page control.
4. **Given** a page number beyond the last page or not a positive whole number, **When** the address is opened, **Then** the "not found" page is shown.
5. **Given** paging through all pages of a set, **When** the cards are collected, **Then** every card appears once and none is repeated.
6. **Given** the catalog has more than 24 sets, **When** a visitor opens the Sets page, **Then** the first 24 sets are shown with page controls, and paging reaches every set exactly once.

### Edge Cases

* The catalog data cannot be read: an error message with a way to retry is shown instead of an empty list, and the error is reported to monitoring without personal data.
* A set with no release date: listed last, with no date shown.
* A card with no image, number or rarity: shown with a placeholder or blank, never a broken layout.
* A card link leads to a page that may not exist yet (card page is a separate ticket).



### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:40+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/36

Sets page and set page, 24 per page, with two database functions for ordering and paging. Test cases: planning/testcases/SCRUM-23_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:43+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/36, reviewed commit 172bd93.

Manual step still to do: apply the migration `browse_sets` to the hosted database before the hosted app can show sets. The quickstart walkthrough on a local database was not done (no Docker).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:54+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/36. Playwright tests reviewed and passing (17/17 in CI).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:57+0700

Regression on dev: the full e2e-web run in CI (regression project included, against a local Supabase) passed, together with checks and database. dev was merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/37. Reminder: apply the migration `browse_sets` to the hosted database before the hosted app can show sets.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T13:58+0700

Open items from this ticket, created as new tickets:

* SCRUM-51 (Improvement, Low): show the set name in the set page's browser tab title.
* SCRUM-52 (Improvement, Low): look up a set by game as well as code.
* SCRUM-53 (Task, Low): tidy the SCRUM-23 Playwright tests.



---

## SCRUM-24: C-04 Item detail, basic

- Type: Story; status: Done; priority: High
- Parent: SCRUM-7 Catalog and Search
- Labels: EP2, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-14T15:52+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-21
- Link: blocks SCRUM-28
- Link: blocks SCRUM-39
- Link: relates to SCRUM-54
- Link: relates to SCRUM-55

### Description

As a user, I want a card page.

Acceptance criteria:

* Shows image, set, number, rarity and all variants. Links back to the set. A price section placeholder exists.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - See a card's details (Priority: P1)

A visitor opens a card from search results or from a set page and sees the card image, name, set, number, rarity and every variant of the card.

**Acceptance Scenarios**:

1. **Given** an imported card with several variants, **When** a visitor opens its page, **Then** the image, name, set name, number, rarity and one entry per variant (finish and language) are shown.
2. **Given** a card with no image, number or rarity, **When** the page is opened, **Then** a neutral image placeholder is shown and the missing fields are omitted or shown as a dash, with no error.
3. **Given** a visitor who is signed out, **When** they open a card page, **Then** it is shown in full.

### User Story 2 - Go back to the set (Priority: P1)

From the card page the visitor follows a link to the card's set page.

**Acceptance Scenarios**:

1. **Given** a card page, **When** the visitor selects the set name, **Then** the set page for that card's set opens.

### User Story 3 - See where prices will appear (Priority: P2)

The card page has a "Prices" section that says prices are coming soon and shows no numbers.

**Acceptance Scenarios**:

1. **Given** any card page, **When** it is opened, **Then** a section headed "Prices" with the text "Prices coming soon" is visible and no price figures are shown.

### Edge Cases

* The id is not a positive whole number, or no product has it: the page is not found.
* The id belongs to a sealed product, not a card: the page is not found.
* A card has no variants: the variants area says so instead of being empty.
* The database cannot be read: an error message is shown and the error is reported without personal data.
* A card has many variants: all are listed.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T15:44+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/38

Adds the public card page /cards/\[id\] (image, set link, number, rarity, variants, prices placeholder). Test cases: planning/testcases/SCRUM-24_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T15:52+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/38, reviewed commit f1e03bb. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T15:58+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/38. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:03+0700

Regression run on dev: 62 passed, 0 failed (CI e2e-web on the dev to main pull request, against a local Supabase). dev merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/39. A local run without a database failed one guest-browsing test because /sets needs the database; it passes in CI.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:03+0700

Tickets created for the open items from this ticket: SCRUM-54 (Improvement: fetch the card once per request) and SCRUM-55 (Task: tidy the SCRUM-24 Playwright tests). Both are linked to SCRUM-24 (Relates).

---

## SCRUM-25: P-01 Price adapter and daily ingestion

- Type: Story; status: Done; priority: High
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-17T00:32+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":8}}
- Link: is blocked by SCRUM-15
- Link: is blocked by SCRUM-21
- Link: blocks SCRUM-26
- Link: blocks SCRUM-46
- Link: relates to SCRUM-80
- Link: relates to SCRUM-81

### Description

As a user, I want current prices without manual updates.

Acceptance criteria:

* An adapter interface with one implementation for the chosen source. Every price point stores `source`, USD price and date.
* A scheduled job runs daily, is idempotent, logs failures and keeps the last known price if a run fails.

## User Scenarios & Testing (from spec.md after clarify)

The "user" who benefits is a collector. The person who sees the job run, and fixes it, is the owner, who operates the product.

### User Story 1 - Current prices are saved every day (Priority: P1)

Once a day, without anyone doing anything, the current US market price of every card variant in the catalog is saved, with the source it came from and the date it applies to.

**Why this priority**: Every price feature (card prices, history charts, portfolio value) needs these prices, and history can only be built from the day saving starts.

**Independent Test**: Run the daily job against a stand-in price source with a small catalog, then read the stored prices.

**Acceptance Scenarios**:

1. **Given** a catalog variant with a TCGplayer product ID and a source that has a market price for its finish, **When** the job runs, **Then** a price is stored for the variant with the source name, the price in USD and the date of the source's data, and the variant is recorded as checked on that date.
2. **Given** a stored price equal to the source's current price, **When** the job runs on a later day, **Then** no new price is stored and the variant's last-checked date moves to the new date.
3. **Given** a stored price different from the source's current price, **When** the job runs on a later day, **Then** a new price is stored for the new date and the earlier price is kept.
4. **Given** one product that has several finishes, **When** the job runs, **Then** each variant gets the price of its own finish only.
5. **Given** the job has already run for the source's current data, **When** it runs again, **Then** no price is added or changed.
6. **Given** nobody starts the job, **When** a day passes, **Then** the job has been started once by its schedule.

### User Story 2 - A failed run is visible and loses nothing (Priority: P2)

When the source is down or part of it fails, the owner can see that the run failed and why, and the prices already stored stay as they are.

**Why this priority**: The source is run by one person with no uptime promise. Silent failure or lost prices would show collectors wrong or missing values.

**Independent Test**: Make the stand-in source fail completely or for one set, run the job, and check the result and the stored prices.

**Acceptance Scenarios**:

1. **Given** stored prices, **When** the source cannot be reached, **Then** the run is reported as failed with the reason and every stored price is unchanged.
2. **Given** one group of cards at the source fails, **When** the job runs, **Then** the other groups' prices are saved, the run is reported as failed and names the failed group.
3. **Given** the job is missing a setting it needs to write prices, **When** it starts, **Then** it fails with a message naming the missing setting and does not report success.
4. **Given** a finished run, **When** the owner reads its log, **Then** it shows the data date, how many variants got a price, how many prices were new or changed, how many were skipped and why, and every failure, and it contains no secret values.
5. **Given** a failed run, **When** the owner starts the job again by hand, **Then** it saves what was missed without duplicating anything.

### User Story 3 - The price source can be replaced (Priority: P3)

The source is used behind one common interface, so another source can take its place without changing how prices are matched or stored.

**Why this priority**: The source may disappear or change its terms (PRD D18). It matters only when that happens.

**Independent Test**: Run the job with a second, stand-in source and check that prices are stored under that source's name.

**Acceptance Scenarios**:

1. **Given** a different implementation of the price source, **When** the job runs with it, **Then** prices are saved by the same rules and carry that source's name.
2. **Given** prices from two sources for one variant, **When** one source's job runs, **Then** the other source's prices are not changed.

### Edge Cases

* A price row without a market price, or with a market price of zero or less, is skipped and counted. No price is ever stored as 0.
* A product at the source that no catalog variant refers to is ignored.
* A variant without a TCGplayer product ID gets no price and is counted.
* A variant whose finish has no matching price row gets no price and is counted. It never takes another finish's price.
* A `1st Edition` variant never takes a `Normal`, `Holofoil`, `Unlimited` or `Unlimited Holofoil` price, even when it carries the unlimited product's ID.
* Old sets name their finishes differently at the source (`Unlimited`, `Unlimited Holofoil`, `1st Edition Holofoil`); these are matched by the rules in FR-007.
* Nothing is deleted when a variant stops having a price at the source: the last known price stays, and its last-checked date stops moving.
* The run priced no variant at all (for example the catalog is empty): it ends as failed. Skipped variants alone do not fail a run.
* The source gives a corrected price for a data date already stored: that date's price is replaced; earlier dates are untouched.
* The source's data date is older than a variant's last-checked date: the variant is left as it is and counted as skipped.
* The job is stopped halfway: what was saved stays valid and the next run completes the rest.
* The job runs for the first time: every matched variant gets its first price.
* Graded and non-English variants get no price from this job (P-06).



### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:19+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/63  
Daily price job: TCGCSV adapter, finish matching, `ingest_prices` migration and the `Prices` workflow. Test cases: `planning/testcases/SCRUM-25_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:25+0700

Code review round 1: 3 issues to fix (https://github.com/nguyenkhietnhan/tcgdane/pull/63).

* A stalled source request has no timeout and can lose the whole run.
* A run that overlaps the source's daily publish can overwrite the previous day's prices.
* The log counts variants of failed groups as "product not at source".



### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:26+0700

Pull request ready for code review again (round 1 fixes pushed): https://github.com/nguyenkhietnhan/tcgdane/pull/63

### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:32+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/63, reviewed commit 30c9945.

Manual steps still to do (owner):

1. Apply the `ingest_prices` migration to the hosted database.
2. Confirm the catalog is imported there.
3. Merge `dev` into `main`, then run the Prices workflow once by hand and check its log.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:32+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/63. No automation test cases, Playwright skipped.

The ticket stays **In Testing**, as agreed on 2026-12-17, until one real run on the hosted database succeeds. Steps (owner):

1. Apply `supabase/migrations/20261216171125_ingest_prices.sql` to the hosted database.
2. Confirm the catalog is imported there.
3. Merge `dev` into `main`, run the Prices workflow once by hand, check its log, then move this ticket to Done.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T00:33+0700

Open items ticketed: SCRUM-80 (product ID fallback can pick a shadowless or stamped printing; check it before the first real price run) and SCRUM-81 (TCGdex price fallback decision).

---

## SCRUM-26: P-02 History snapshots and stale badge

- Type: Story; status: Done; priority: High
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-17T12:45+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-25
- Link: blocks SCRUM-28
- Link: blocks SCRUM-29
- Link: blocks SCRUM-37
- Link: relates to SCRUM-82
- Link: relates to SCRUM-83

### Description

As a user, I want to trust price freshness.

Acceptance criteria:

* A daily snapshot per variant is stored from day one. The UI shows "last updated" date.
* A "stale" badge shows if the price is older than 48 hours. Items without a price show "insufficient data".

## User Scenarios & Testing (from spec.md after clarify)

The user is a collector, signed in or not, looking at a card.

### User Story 1 - See when each price was last updated (Priority: P1)

On a card page, the Prices section says for every variant of the card when its price was last updated, so the collector knows how current it is.

**Why this priority**: Without the date a price cannot be trusted, and price amounts (P-04) depend on it.

**Independent Test**: Open the page of a card whose variants have saved prices of known dates.

**Acceptance Scenarios**:

1. **Given** a variant whose price was last checked against source data of 16 December 2026, **When** the card page is opened, **Then** the Prices section shows that variant with "Last updated Dec 16, 2026".
2. **Given** a card with several variants checked on different dates, **When** the card page is opened, **Then** each variant shows its own date.
3. **Given** a variant whose price has not changed for weeks but was checked today, **When** the card page is opened, **Then** the date is today's check date and there is no "Stale" badge.

### User Story 2 - Be warned when a price is old (Priority: P2)

A price older than 48 hours is marked "Stale".

**Why this priority**: The source and the daily job can fail; an old price must not look current.

**Independent Test**: Open the page of a card with a variant last checked several days ago.

**Acceptance Scenarios**:

1. **Given** a variant whose price is older than 48 hours, **When** the card page is opened, **Then** a "Stale" badge shows next to its "Last updated" date.
2. **Given** a variant whose price is 48 hours old or less, **When** the card page is opened, **Then** no "Stale" badge shows.
3. **Given** a healthy daily price feed, including a run that starts some hours late, **When** the card page is opened at any time, **Then** no variant is marked stale.

### User Story 3 - Know when there is no price (Priority: P3)

A variant with no price says "Insufficient data".

**Why this priority**: A blank would look like a fault.

**Independent Test**: Open the page of a card with a variant that never got a price.

**Acceptance Scenarios**:

1. **Given** a variant that never got a price, **When** the card page is opened, **Then** its line shows "Insufficient data", with no date and no badge.
2. **Given** a card with priced and unpriced variants, **When** the card page is opened, **Then** each variant shows its own state.
3. **Given** a card with no variants, **When** the card page is opened, **Then** the Prices section shows "Insufficient data".

### Edge Cases

* Graded and non-English variants get no price from the daily job, so they show "Insufficient data".
* A variant with prices from more than one source shows the newest check date.
* A data date later than the current time is not stale.
* A variant that stopped having a price at the source keeps its last date and becomes stale.
* If prices cannot be read, the page shows the existing error page; it never claims "Insufficient data" for a failed read.
* The age is judged when the page is requested, not when the app was built.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T12:39+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/66  
The card page now shows each variant's last updated date, a Stale badge or "Insufficient data". Test cases: `planning/testcases/SCRUM-26_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T12:45+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/66, reviewed commit daa64b3. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:01+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/66. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:02+0700

Open items from this ticket are now tickets: SCRUM-82 (re-import can clear a correct product ID) and SCRUM-83 (saved prices of a cleared product ID).

---

## SCRUM-27: P-03 USD to VND and currency selector

- Type: Story; status: Done; priority: High
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-17T13:50+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-16
- Link: blocks SCRUM-28
- Link: blocks SCRUM-34
- Link: relates to SCRUM-84
- Link: relates to SCRUM-85

### Description

As a Vietnam user, I want prices in VND.

Acceptance criteria:

* A daily FX rate is stored. The selector switches USD and VND and the choice is saved on the profile.
* Past daily rates are available, so a user-entered amount can be converted at its purchase date.
* VND is rounded to the nearest 1,000. A note states prices are US market values converted.

## User Scenarios & Testing (from spec.md after clarify)

The user is a visitor or a collector, often in Vietnam, who wants to read US market values in Vietnamese dong.

### User Story 1 - Choose USD or VND (Priority: P1)

The top bar has a currency selector with USD and VND. The choice stays on the following pages and visits, and for a signed-in collector it is saved on their profile.

**Why this priority**: Without the choice nothing can be shown in VND.

**Independent Test**: Pick VND in the top bar, move to another page and reload; VND is still selected.

**Acceptance Scenarios**:

1. **Given** a first-time visitor, **When** any page is opened, **Then** the selector offers exactly USD and VND and shows USD.
2. **Given** a signed-out visitor, **When** they pick VND, open another page and reload it, **Then** the selector still shows VND.
3. **Given** a signed-in collector, **When** they pick VND, **Then** their profile's currency is VND.
4. **Given** a signed-in collector whose profile currency is VND, **When** they sign in on a browser that has no choice or has USD, **Then** the selector shows VND.
5. **Given** a signed-in collector who picked VND, **When** they pick USD, **Then** the selector and the profile are back to USD.
6. **Given** one collector's choice, **When** it is saved, **Then** no other person's profile changes.

### User Story 2 - Know that VND prices are converted US values (Priority: P2)

With VND selected, the Prices section of a card page says that prices are US market values converted to Vietnamese dong.

**Why this priority**: A Vietnam user must not mistake a converted US value for a local selling price.

**Independent Test**: Open a card page with VND selected, then with USD selected.

**Acceptance Scenarios**:

1. **Given** VND is selected, **When** a card page is opened, **Then** the Prices section shows "Prices are US market values converted to Vietnamese dong."
2. **Given** USD is selected, **When** a card page is opened, **Then** the note is not shown.
3. **Given** a card page is open, **When** the currency is switched, **Then** the note appears or disappears without a manual reload.

### User Story 3 - Exchange rates are saved every day, including past days (Priority: P1)

The exchange rate from US dollars to Vietnamese dong is saved daily, and past days are filled in, so an amount can be converted at any purchase date.

**Why this priority**: Converting amounts, now and in later tickets, needs stored rates.

**Independent Test**: Run the daily rate job against an empty store and against a store with gaps, then look up rates for given dates.

**Acceptance Scenarios**:

1. **Given** no stored rates, **When** the daily job runs, **Then** every day the source has, from 6 March 2024 to its latest day, is stored with its source.
2. **Given** some days are already stored, **When** the job runs again, **Then** only missing days are added and stored rates are unchanged.
3. **Given** the source has no rate for some day, **When** the job runs, **Then** that day is skipped and the run still succeeds.
4. **Given** the source cannot be reached or gives an unusable value, **When** the job runs, **Then** nothing invalid is stored, earlier rates are kept and the run is reported as failed.
5. **Given** stored rates, **When** a rate is asked for a date, **Then** that date's rate is used; if it has none, the nearest earlier date's; if there is no earlier one, the nearest later one.
6. **Given** a US dollar amount and a rate, **When** it is converted and shown in VND, **Then** it is rounded to the nearest 1,000.

### Edge Cases

* No rate is stored yet, or the rate store is not ready: the selector, the note and all pages still work; no VND amount is produced.
* Saving the choice on the profile fails or is refused: the selector goes back to the currency saved on the profile, no error page appears and the failure is reported to monitoring.
* After signing out, the browser's own last choice applies.
* The saved browser choice holds any other value: USD is used.
* A VND amount under 500 is shown as 0 ₫; exactly 500 above a multiple of 1,000 rounds up.
* The price job fails: the rate job still runs, and the reverse; either failure makes the daily run fail.
* A visitor on a small screen reaches the selector through the Menu button.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:34+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/67  
USD/VND selector, daily FX rates with backfill, and the converted-values note. Test cases: planning/testcases/SCRUM-27_TestCases.md.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:40+0700

Code review round 1: 5 issues to fix (https://github.com/nguyenkhietnhan/tcgdane/pull/67).

1. A failed save (offline) can show the global error page.
2. Five failing old days would stop newer rates from being stored.
3. The mirror is not used when the CDN returns an unusable file.
4. A choice made before the page is ready is lost.
5. No tests for saving and reading the choice.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:41+0700

The five review findings are fixed and pushed. Ready for code review again: https://github.com/nguyenkhietnhan/tcgdane/pull/67

### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:43+0700

Code review round 2: 2 issues, both fixed and pushed (an auth failure during a save was not reported; the rate job could stop early). Reviewing again: https://github.com/nguyenkhietnhan/tcgdane/pull/67

### Comment, Nhan NGUYEN Khiet, 2026-12-17T13:50+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/67, reviewed commit e0f40fec8b84b5134a8d6a35afd5554180ddfd7c.

Manual steps still to do (owner): apply `supabase/migrations/20261217070000_fx_rate.sql` to the hosted database, then merge `dev` into `main` and run the `Prices` workflow once. The ticket stays In Testing until a real run has stored rates.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T14:27+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/67. Playwright tests reviewed and passing.

The ticket stays In Testing until one real rate run on the hosted database has stored rates. Owner steps, in order: (1) apply `supabase/migrations/20261217070000_fx_rate.sql` to the hosted database, (2) merge `dev` into `main`, (3) run the `Prices` workflow once (the first run took about 4 minutes locally).

### Comment, Nhan NGUYEN Khiet, 2026-12-17T14:28+0700

Tickets for the open items: SCRUM-84 (reject implausible exchange rates) and SCRUM-85 (prerender error on /portfolio). The flaky sets test is tracked in SCRUM-74.

---

## SCRUM-28: P-04 Item price section and chart

- Type: Story; status: Done; priority: High
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-17T16:55+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-26
- Link: is blocked by SCRUM-27
- Link: is blocked by SCRUM-24
- Link: blocks SCRUM-31
- Link: relates to SCRUM-86

### Description

As a user, I want price and history on the card page.

Acceptance criteria:

* Shows market price per variant and a chart with ranges 1D, 7D, 1M, 3M, 6M. A range with too little history shows "not enough history".

## User Scenarios & Testing (from spec.md after clarify)

The user is a collector, signed in or not, looking at a card. A variant "has a price" when at least one market price is saved for it.

### User Story 1 - See the market price of each variant (Priority: P1)

The card page's Prices section shows each variant's current market price in the chosen currency, next to how current it is.

**Why this priority**: The price is the main thing a collector looks for, and it is the first place the product shows one.

**Independent Test**: Open the page of a card whose variants have saved prices, once with USD and once with VND.

**Acceptance Scenarios**:

1. **Given** USD is chosen and a variant's latest saved price is 12.34 US dollars, checked today, **When** the card page is opened, **Then** its line reads "Normal · en: $12.34 · Last updated <that date>".
2. **Given** VND is chosen, a rate of 26,000 VND per dollar applies today and a variant's price is 12.34 US dollars, **When** the card page is opened, **Then** its line shows "321,000 ₫" and the converted-values note shows.
3. **Given** a card with several priced variants, **When** the card page is opened, **Then** each variant shows its own price.
4. **Given** a variant whose price is stale, **When** the card page is opened, **Then** the price still shows, with the "Stale" badge.
5. **Given** a variant that never got a price, **When** the card page is opened, **Then** its line shows "Insufficient data" and no amount.

### User Story 2 - See the price history as a chart (Priority: P2)

A chart shows how one variant's price moved over a chosen range: 1D, 7D, 1M, 3M or 6M.

**Why this priority**: History shows whether a price is high or low, but needs the current price first.

**Independent Test**: Open the page of a card with a variant that has more than six months of saved prices, and a second variant; switch ranges and variants.

**Acceptance Scenarios**:

1. **Given** a card with a priced variant whose history reaches back 30 days or more, **When** the card page is opened, **Then** a chart of that variant shows with the range 1M selected.
2. **Given** that chart, **When** the user picks another range, **Then** the chart shows that range and the picked range is marked as selected.
3. **Given** a card with two priced variants, **When** the user picks the other variant, **Then** the chart shows the other variant's history.
4. **Given** a price that did not change for several days, **When** the chart is shown, **Then** those days draw at the same level, with no gap.
5. **Given** VND is chosen, **When** the chart is shown, **Then** its values are in VND, converted at the same rate as the current price.

### User Story 3 - Know when there is not enough history (Priority: P3)

A range longer than the saved history says "not enough history" instead of drawing a chart.

**Why this priority**: History only started with the first daily price run, so long ranges are empty for months and must not look broken or complete.

**Independent Test**: Open the page of a card with a variant whose history is a few days old and pick each range.

**Acceptance Scenarios**:

1. **Given** a variant whose earliest saved price is 10 days before its last checked date, **When** the user picks 1D or 7D, **Then** a chart shows; **When** the user picks 1M, 3M or 6M, **Then** "not enough history" shows and no chart is drawn.
2. **Given** a variant with a price saved for one day only, **When** the card page is opened, **Then** every range shows "not enough history".
3. **Given** a variant whose earliest saved price is exactly 30 days before its last checked date, **When** the user picks 1M, **Then** a chart shows.

### Edge Cases

* A card with no priced variant, or with no variants, shows no chart and no range or variant control.
* A variant checked but with no saved price shows its date without an amount. A variant with no price check shows "Insufficient data" and no amount.
* Graded and non-English variants get no price from the daily job, so they are not offered in the chart.
* A variant whose price is stale has a chart that ends on its last checked date, not today.
* With VND chosen and no rate stored, or the rate cannot be read, no amounts and no chart show; a short message says VND prices are unavailable, and dates, badges and the rest of the page still show.
* If the card or its prices cannot be read, the page shows the existing error page; it never claims "Insufficient data" for a failed read.
* A variant with prices from more than one source uses only the source checked most recently.
* A day on which the daily job did not run looks like an unchanged price (known limit of the saved data).



### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:45+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/70  
The card page shows each variant's market price (USD or VND) and a 1D to 6M history chart. Test cases: planning/testcases/SCRUM-28_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:50+0700

Code review round 1: 1 issue to fix (https://github.com/nguyenkhietnhan/tcgdane/pull/70).

* The chart's range radios share one group name across cards, so going Back can show no selected range.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:51+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/70 (round 1 fix pushed). Test cases: planning/testcases/SCRUM-28_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:55+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/70, reviewed commit 96487d331d1e044462da40d02dd3e43b4d5265f2. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T17:21+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/70. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T17:21+0700

Open items: created SCRUM-86 (missed price job days look unchanged in the chart, linked as Relates). The local SCRUM-24 TC-002 failure is noted on SCRUM-60.

---

## SCRUM-29: P-05 Price and change in search rows

- Type: Story; status: Done; priority: High
- Parent: SCRUM-7 Catalog and Search
- Labels: EP2, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-17T22:28+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-26
- Link: is blocked by SCRUM-22
- Link: blocks SCRUM-33

### Description

As a user, I want to see price and movement in results.

Acceptance criteria:

* Each row shows current price and change in amount and percent (green up, red down). Rows without data show a dash.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - See price and movement in search results (Priority: P1)

A user searches for a card and sees, on each result row, the current market price and how much it moved over one day, without opening the card.

**Why this priority**: This is the ticket.

**Independent Test**: Search for cards with known price history and compare each row with that history.

**Acceptance Scenarios**:

1. **Given** a card whose price was $10.00 one day before its last checked date and is $12.50 on it, **When** the user searches for it, **Then** the row shows the finish, $12.50, and the change +$2.50 (+25.00%) in green with an up mark.
2. **Given** a card whose price fell from $10.00 to $7.50, **When** the user searches, **Then** the row shows $7.50 and −$2.50 (−25.00%) in red with a down mark.
3. **Given** a card whose price did not change in that day, **When** the user searches, **Then** the row shows the price and $0.00 (0.00%) in a neutral colour with no up or down mark.
4. **Given** a card with no price data, **When** the user searches, **Then** the row shows a dash for the price and a dash for the change, and no finish.
5. **Given** a card with several priced finishes, **When** the user searches, **Then** the row shows one of them by the order in FR-002 and names it.

(FR-002 order: the first variant that has a price, English before other languages, then finish Normal, Holofoil, Reverse Holofoil, then others by name, then ungraded before graded.)

### User Story 2 - Read the prices in the chosen currency (Priority: P2)

A user who chose VND sees row prices and changes in Vietnamese dong.

**Why this priority**: Currency choice already applies to the card page; rows must agree with it.

**Independent Test**: Choose VND, search, and compare the rows with the card page.

**Acceptance Scenarios**:

1. **Given** VND is selected and a rate is stored, **When** the user searches, **Then** price and change amount show in VND rounded to the nearest 1,000, the percent is the same as in USD, and the panel says "Prices are US market values converted to Vietnamese dong."
2. **Given** VND is selected and no rate is stored, **When** the user searches, **Then** the rows show dashes for price and change and no dollar amount.
3. **Given** the user switches currency after a search, **When** they search again, **Then** the rows use the new currency.

### Edge Cases

* A card with a price but less than one day of history shows the price and a dash for the change.
* A previous price of 0 shows the change amount and a dash for the percent.
* A card with no variants, or with variants that have no price, shows dashes and no finish.
* A stale price is shown like any other; rows carry no "Stale" badge (the card page shows it).
* If prices or the rate cannot be read, the search results still show, with dashes, and the error is reported without the search text.
* A visitor who is not signed in sees the same prices.
* On a narrow screen the card name, set and price stay readable.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T22:15+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/71  
Search rows now show price and one-day change. Test cases: planning/testcases/SCRUM-29_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-17T22:20+0700

Code review round 1: 3 issues to fix. https://github.com/nguyenkhietnhan/tcgdane/pull/71

* Focusing the search box again can replace good results with an error.
* A failed price read reaches Sentry without its code or message.
* A long VND change can squeeze the card name on a narrow screen.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T22:23+0700

The three review findings are fixed and pushed: https://github.com/nguyenkhietnhan/tcgdane/pull/71

### Comment, Nhan NGUYEN Khiet, 2026-12-17T22:28+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/71, reviewed commit bbb527735c5c8d5ca9fe2647c7ec67668bb93f75. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T22:37+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/71. Playwright tests reviewed and passing.

---

## SCRUM-30: H-01 Portfolio CRUD

- Type: Story; status: Done; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Must
- Created: 2026-12-07T01:48+0700; resolved: 2026-12-18T01:27+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-18
- Link: blocks SCRUM-31
- Link: relates to SCRUM-87

### Description

As a user, I want several portfolios.

Acceptance criteria:

* Create, rename and delete. Deleting a non-empty portfolio asks for confirmation. "Main" cannot be deleted. No limit on portfolios.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - See my portfolios and create one (Priority: P1)

A signed-in collector opens the Portfolio page, sees all their portfolios (at least "Main") and creates another one with a name of their choice.

**Why this priority**: Without it there is only ever one portfolio; it is the core of the story.

**Independent Test**: Sign in, open Portfolio, create "Binder" and see it listed beside "Main".

**Acceptance Scenarios**:

1. **Given** a new verified account, **When** the collector opens Portfolio, **Then** the list shows one portfolio, "Main", marked "Default", with the heading "Portfolios".
2. **Given** the Portfolio page, **When** the collector enters "Binder" and chooses "Create portfolio", **Then** "Binder" appears in the list and the name field is empty again.
3. **Given** the Portfolio page, **When** the collector submits a blank name or only spaces, **Then** nothing is created and "Enter a name." is shown.
4. **Given** the Portfolio page, **When** the collector submits a name longer than 100 characters, **Then** nothing is created and "Use at most 100 characters." is shown with the typed name kept.
5. **Given** a portfolio "Binder", **When** the collector creates another "Binder", **Then** both are listed.
6. **Given** a signed-out visitor, **When** they open Portfolio, **Then** they see the sign-in prompt and no portfolio.

### User Story 2 - Rename a portfolio (Priority: P2)

A collector changes the name of any of their portfolios, including the default one.

**Why this priority**: Needed to correct or reorganise names, but the collection works without it.

**Independent Test**: Rename "Binder" to "For sale" and reload the page.

**Acceptance Scenarios**:

1. **Given** a portfolio "Binder", **When** the collector chooses "Rename", enters "For sale" and saves, **Then** the list shows "For sale", also after a reload.
2. **Given** the default portfolio "Main", **When** the collector renames it to "Vault", **Then** it shows "Vault", is still marked "Default" and still cannot be deleted.
3. **Given** the rename field, **When** the collector saves a blank or too long name, **Then** the old name is kept and the same message as for creating is shown.
4. **Given** the rename field, **When** the collector chooses "Cancel", **Then** nothing changes.

### User Story 3 - Delete a portfolio (Priority: P3)

A collector removes a portfolio they no longer need. One that holds something asks first. The default portfolio cannot be removed.

**Why this priority**: Housekeeping; the destructive action, so it needs its safeguards.

**Independent Test**: Delete an empty portfolio, then one with a holding, and check the default offers no delete.

**Acceptance Scenarios**:

1. **Given** an empty portfolio "Binder", **When** the collector chooses "Delete", **Then** it is removed without a question.
2. **Given** a portfolio with at least one holding, **When** the collector chooses "Delete", **Then** a confirmation names the portfolio and the number of holdings that will be deleted, and nothing is removed yet.
3. **Given** that confirmation, **When** the collector chooses "Delete portfolio", **Then** the portfolio and its holdings are removed.
4. **Given** that confirmation, **When** the collector chooses "Cancel", **Then** nothing is removed.
5. **Given** the default portfolio, **When** the collector looks at its actions, **Then** there is no "Delete".
6. **Given** the default portfolio, **When** a delete is attempted without the page (a direct request), **Then** it is refused and the portfolio stays.

### Edge Cases

* A portfolio was already deleted elsewhere (another tab or device): renaming or deleting it shows "That portfolio no longer exists." and the list refreshes.
* A portfolio that looked empty received a holding before "Delete" was chosen: the confirmation is shown instead of deleting.
* Saving fails (service unreachable or refused): a message says the change was not saved, and what was typed is kept.
* Reading the list fails: the page shows an error with a way to try again, not an empty list.
* A second portfolio the collector names "Main" is an ordinary portfolio and can be deleted.
* An account with no portfolio (made before portfolios were created at sign-up): the page shows an empty list with the create form; once the database change is applied, such accounts get a default "Main".
* Another collector's portfolio can never be seen, renamed or deleted.
* Very many portfolios: all are listed; none are silently left out.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:17+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/72  
Portfolios can be created, renamed and deleted; the default "Main" cannot be deleted. Test cases: planning/testcases/SCRUM-30_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:20+0700

Code review round 1: 5 issues to fix. https://github.com/nguyenkhietnhan/tcgdane/pull/72

1. A failed save could replace the form with the error page and lose the typed name.
2. An auth-service failure redirected a signed-in collector to sign-in.
3. Without the migration, renaming "Main" could move the protection to a newer "Main".
4. A confirmed delete could remove more holdings than the dialog named.
5. Text typed while a create was saving was erased.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:20+0700

Pull request ready for code review again, round 1 findings fixed: https://github.com/nguyenkhietnhan/tcgdane/pull/72

### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:21+0700

Code review round 2: 4 issues to fix. https://github.com/nguyenkhietnhan/tcgdane/pull/72

1. A rate-limited or timed-out auth check redirected to sign-in.
2. An auth outage showed the sign-in prompt on the Portfolio page.
3. A portfolio deleted elsewhere could report "not saved" and stay listed.
4. The analysis report still described the old default rule.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:22+0700

Pull request ready for code review again, round 2 findings fixed: https://github.com/nguyenkhietnhan/tcgdane/pull/72

### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:27+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/72, reviewed commit ccb66249fbb5a11ce16fbd82f6659d1346e573c7.

Manual step still to do: apply supabase/migrations/20261218010000_default_portfolio.sql to the hosted database before releasing to main.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:44+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/72. Playwright tests reviewed and passing.

Manual step still to do: apply supabase/migrations/20261218010000_default_portfolio.sql to the hosted database before releasing to main.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T01:45+0700

Open item ticketed: SCRUM-87 (check the holding count and delete the portfolio in one step).

---

## SCRUM-31: H-02 Add holding

- Type: Story; status: Done; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Must
- Created: 2026-12-07T01:49+0700; resolved: 2026-12-19T00:08+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-30
- Link: is blocked by SCRUM-28
- Link: blocks SCRUM-32
- Link: blocks SCRUM-33
- Link: blocks SCRUM-34
- Link: blocks SCRUM-36
- Link: relates to SCRUM-89

### Description

As a user, I want to record what I own.

Acceptance criteria:

* Choose portfolio, variant, condition, quantity and optional cost per unit. Quantity merges only when variant, condition, purchase date and cost (amount and currency) all match; otherwise a separate holding is created.
* Purchase date can be chosen and defaults to today. The cost is converted at that date's FX rate (if that date has none, the nearest earlier date's, or failing that the nearest later one) and saved in both USD and VND.
* Portfolio total updates immediately.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T00:07+0700

Code review, round 1: 1 issue to fix (reviewed commit 31b508f).

* `apps/web/src/lib/portfolio/add.ts:76`: on a database without `add_holding`, two adds to the same holding at once can lose copies while both report success. Fix: update only while the quantity is still the one read, and read again otherwise.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T00:08+0700

Code review passed. Looks good to me. Reviewed commit 99a59a5 (local; the pull request is opened in step 9).

Checked: requirements and acceptance scenarios against the code, constitution and project rules, lint, type check, 555 unit tests, 373 database tests, `/code-review` (round 2 on the fix only).

Non-blocking:

* After a successful save, if reading the portfolios again fails briefly, the form (and its confirmation) is replaced by "unavailable right now".
* A round-2 nit about the message after repeated conflicts needs no change: it already says "Your change was not saved. Please try again."

Manual step: apply migration `20261219010000_add_holding.sql` to the hosted database (the app works without it).

### Comment, Nhan NGUYEN Khiet, 2026-12-19T00:43+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/80. Playwright tests reviewed and passing.

Manual step left: apply migration `20261219010000_add_holding.sql` to the hosted database (the app works without it). qa_mode: full.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T00:44+0700

Ticket for the open item: SCRUM-89 (Task) - choose an analytics tool and send the holding_added event.

---

## SCRUM-32: H-03 Edit and remove holding

- Type: Story; status: Done; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Must
- Created: 2026-12-07T01:49+0700; resolved: 2026-12-19T01:08+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":2}}
- Link: is blocked by SCRUM-31
- Link: relates to SCRUM-90
- Link: relates to SCRUM-91
- Link: relates to SCRUM-92
- Link: relates to SCRUM-93

### Description

Quantity, condition and cost can be edited. Removal asks no more than one confirmation. Totals update.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T01:06+0700

Code review round 1: fix first (1 blocker, 1 nit). Local commit 67e8654.

1. `apps/web/src/app/portfolio/[id]/actions.ts:92` (blocker): every edit writes `condition`, which fires the database condition check even when unchanged, so a holding whose card was later corrected to sealed or graded cannot be edited at all. Fix: write `condition` only when it differs from the stored one.
2. `apps/web/src/app/portfolio/[id]/actions.ts:53` (nit): an unverified collector editing or removing is told to verify "before adding cards". Fix: wording that fits a change.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T01:08+0700

Code review passed. Looks good to me. Reviewed commit 22a5f88 (local; the pull request is opened in step 9).

Checked: the spec's requirements against the code; lint, type check and 570 unit tests; a code review of the app code, and a second one of the fix (no findings). Both round 1 items are fixed. No database change and no manual steps.

Non-blocking, found in already merged code (not part of this ticket): the forgot-password wait message can show that an account exists; the proxy redirect can drop a refreshed session cookie; reusing the current password on reset shows only a generic error.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T01:29+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/82. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T01:29+0700

Open items filed: SCRUM-90 (proxy redirect drops session cookies), SCRUM-91 (reused password shows a generic error), SCRUM-92 (forgot-password wait message), SCRUM-93 (prerender error on the card page).

---

## SCRUM-33: H-04 Add from search, Adding to selector

- Type: Story; status: Backlog; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-31
- Link: is blocked by SCRUM-29

### Description

A portfolio selector sits on the Explore page. The + button on a row adds to it. The row shows "Qty: n" owned.

---

## SCRUM-34: H-05 Portfolio value and gain/loss

- Type: Story; status: Done; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Must
- Created: 2026-12-07T01:49+0700; resolved: 2026-12-19T13:50+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-31
- Link: is blocked by SCRUM-27
- Link: blocks SCRUM-35
- Link: blocks SCRUM-37
- Link: blocks SCRUM-38
- Link: blocks SCRUM-40
- Link: blocks SCRUM-41
- Link: relates to SCRUM-94

### Description

As an investor, I want to see worth and profit.

Acceptance criteria:

* Line value = unit price x quantity. Portfolio value = sum. Gain/loss = value minus cost basis, in amount and percent, shown only where cost exists.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T13:50+0700

Code review passed. Looks good to me. Reviewed commit d034bf314ab8db90cbd4a247dca43f7cff4c2101 (local; the pull request is opened in step 9).

Checked: spec requirements FR-001 to FR-013, constitution and project rules, lint, type check, 581 Vitest tests, /code-review (medium). No blockers.

Fixed from the review: in VND without a rate, the page no longer says prices were converted or that unpriced holdings count as zero.

Not blocking: the add-to-portfolio form (SCRUM-31) keeps a typed amount when the top-bar currency is switched, so it can be saved in the other currency.

Manual steps: none.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:00+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/83. Playwright tests reviewed and passing. (qa_mode: full)

### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:01+0700

Ticket made from the open items: SCRUM-94 (Bug, Low: a typed cost changes currency when the top-bar currency is switched). The Date.now() prerender error on /cards/\[id\] seen in the test run is already SCRUM-93.

---

## SCRUM-35: H-06 Missing-price flag

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":2}}
- Link: is blocked by SCRUM-34

### Description

Items without a price count as zero and carry a visible flag. A banner states how many items are unpriced.

---

## SCRUM-36: H-07 Manual price override

- Type: Story; status: Done; priority: High
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Must
- Created: 2026-12-07T01:49+0700; resolved: 2026-12-19T14:13+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-31
- Link: blocks SCRUM-38

### Description

As a user (and a Vietnam user for local prices), I want to set my own price per holding.

Acceptance criteria:

* An override replaces the market price for that holding only. It is marked in the UI and can be cleared. The override feeds the portfolio total.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:13+0700

Code review passed. Looks good to me. Reviewed commit 0345f2f5f3558e6fb595a2dfc12769e3a4100a56 (local; the pull request is opened in step 9).

Checked: every requirement in the spec (FR-001 to FR-010), the constitution's money and data rules, /code-review (medium, no findings), lint, type check and 589 unit tests. No migration, so database tests were not needed.

Non-blocking findings: none. Manual steps: none.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:41+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/84. Playwright tests reviewed and passing. qa_mode: full.

### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:42+0700

Open items: no new ticket. The card page `Date.now()` log error is already filed as SCRUM-93 (commented there). Not ticketed: TC-006 failed once in a parallel local run and did not reproduce in 15 repeats; local browser tests at 4 workers hit page-load timeouts on the dev server.

---

## SCRUM-37: D-01 Dashboard value chart

- Type: Story; status: Done; priority: High
- Parent: SCRUM-10 Dashboard and Analytics
- Labels: EP6, Must
- Created: 2026-12-07T01:49+0700; resolved: 2026-12-19T15:08+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":7,"name":"S3","state":"active","boardId":1,"goal":"A user can add cards and see their portfolio value, gain/loss and dashboard chart, with manual price override.","startDate":"2026-12-18T02:00Z","endDate":"2026-12-24T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-34
- Link: is blocked by SCRUM-26
- Link: blocks SCRUM-44
- Link: relates to SCRUM-95

### Description

As a user, I want to see value over time.

Acceptance criteria:

* Total value and gain/loss at the top. Chart ranges 1D, 7D, 1M, 3M, 6M using current holdings against price snapshots.
* Empty dashboard prompts to search and add a first card. Not-enough-history state exists.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T15:07+0700

Code review round 1 (local commit 287ab2e): 1 issue to fix.

* `apps/web/src/lib/portfolio/dashboard-data.ts:143`: a price saved by the price job while the page loads can be later than the check date read with the holdings, so the total and the chart's last point differ. Fix: drop points dated after the variant's last check.



### Comment, Nhan NGUYEN Khiet, 2026-12-19T15:08+0700

Code review passed. Looks good to me. Reviewed commit bbb8f62 (local; the pull request is opened in step 9).

Checked: spec requirements FR-001 to FR-010 against the code, lint, type check, 605 Vitest tests, and a bug review of the app code. The round 1 issue (late price points) is fixed with a test; the re-review found nothing.

Non-blocking: on /portfolio the "Your collection" h2 comes before the page's "Portfolios" h1.

Manual steps: none (no migration).

### Comment, Nhan NGUYEN Khiet, 2026-12-19T15:13+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/85. Playwright tests written and code-reviewed, not run (no run test for QA).

### Comment, Nhan NGUYEN Khiet, 2026-12-19T15:13+0700

Follow-up ticket from the open items: SCRUM-95 (Improvement, Low): one newly listed card blanks the longer dashboard chart ranges.

Not ticketed: heading order on /portfolio (quick fix); 1,000-item load time (covered by SCRUM-44); the new Playwright specs have not been run yet (CI runs them on the next push to main).

---

## SCRUM-38: H-08 Filters

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-34
- Link: is blocked by SCRUM-36

### Description

Filter by cards or sealed, owned or not owned (relative to the selected portfolio), and has price override. Filters combine with AND and the count updates.

---

## SCRUM-39: H-09 Watchlist

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-24
- Link: is blocked by SCRUM-19

### Description

A watch toggle on any item. A "watchlist only" filter exists. Persisted per user.

---

## SCRUM-40: H-10 Bulk copy, move, delete

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-34
- Link: blocks SCRUM-44

### Description

Multi-select holdings, then copy, move or delete in one action with one summary confirmation. Totals recalculate.

---

## SCRUM-41: H-11 CSV export

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-8 Portfolio Management
- Labels: EP3, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-34

### Description

Export a portfolio to CSV with name, set, number, variant, condition, quantity, cost, price, value. Opens correctly in Excel (UTF-8).

---

## SCRUM-42: S-01 Account deletion

- Type: Story; status: Backlog; priority: High
- Parent: SCRUM-11 Settings and Compliance
- Labels: EP10, Must
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-18
- Link: blocks SCRUM-45

### Description

A user can delete their account from settings after confirmation. All personal data and portfolios are removed.

---

## SCRUM-43: S-02 Privacy policy and terms

- Type: Story; status: Backlog; priority: High
- Parent: SCRUM-11 Settings and Compliance
- Labels: EP10, Must
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":2}}
- Link: blocks SCRUM-45

### Description

Both pages are published and linked in the footer and sign-up. They state that price data is third-party and prices are estimates.

---

## SCRUM-44: Q-01 E2E tests and performance pass

- Type: Story; status: Backlog; priority: High
- Parent: SCRUM-12 Quality and Launch
- Labels: EPQ, Must
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":5}}
- Link: is blocked by SCRUM-40
- Link: is blocked by SCRUM-37
- Link: blocks SCRUM-45

### Description

Automated E2E covers sign-up, search, add holding, value, delete account. A portfolio of 1,000 items loads in under 2 seconds. Lighthouse accessibility score of 90 or higher on the main pages.

---

## SCRUM-45: Q-02 Private beta

- Type: Story; status: Backlog; priority: High
- Parent: SCRUM-12 Quality and Launch
- Labels: EPQ, Must
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":8,"name":"S4","state":"future","boardId":1,"goal":"The MVP is compliant, tested and in the hands of 20-50 beta users.","startDate":"2027-01-25T02:00Z","endDate":"2027-02-05T11:00Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: is blocked by SCRUM-44
- Link: is blocked by SCRUM-42
- Link: is blocked by SCRUM-43

### Description

20 to 50 users invited. A feedback form is live. Top 5 issues are triaged. A go or no-go decision is written.

---

## SCRUM-46: P-06 Graded and sealed prices

- Type: Story; status: Backlog; priority: Medium
- Parent: SCRUM-9 Pricing and Market Data
- Labels: EP5, Should
- Created: 2026-12-07T01:49+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016","value":5},"Sprint":{"id":"customfield_10020"}}
- Link: is blocked by SCRUM-25
- Link: is blocked by SCRUM-15

### Description

As a user, I want graded and sealed prices where the source provides them.

Acceptance criteria:

* Sealed products appear in the catalog if the source covers them. A graded price table by company and grade is shown where data exists.



---

## SCRUM-47: Restructure the repository into apps/web and npm workspaces

- Type: Story; status: Done; priority: High
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Must, infrastructure
- Created: 2026-12-12T21:58+0700; resolved: 2026-12-12T22:24+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: relates to SCRUM-48

### Description

As the owner, I want the web app in its own `apps/web` folder, so that a mobile app and separate test projects can be added later without another reshuffle.

Plan: `planning/repo-restructure-plan.md` (section 3 has the steps, section 2 the target structure).

**Acceptance criteria**

* The Next.js app, its Vitest tests and its config live in `apps/web/`, moved with `git mv` so history is kept. `.github`, `.claude`, `.specify`, `specs`, `supabase`, `planning` and `scripts` stay at the root.
* The repo is an npm workspace. Every command in CLAUDE.md (`npm ci`, `dev`, `build`, `lint`, `typecheck`, `test`) still works from the root with the same name.
* The ESLint hook (`scripts/eslint-hook.mjs`) still lints files under `apps/web`; a deliberate lint error is blocked.
* `backlog-sync.test.ts` and any other test that reads files outside the app find them at the new paths.
* CI is green; job names `checks` and `database` are unchanged. The database job still works from the root.
* Vercel Root Directory is set to `apps/web`; the PR preview builds and `main` deploys after the merge.
* CLAUDE.md, README.md and the other docs describe the new layout; no doc refers to the old paths. Nested `apps/web/CLAUDE.md` holds the app-specific rules; `AGENTS.md` stays at the root as a short file with a pointer.
* App behaviour does not change.

**Notes**

* One pull request: CI, Vercel and the move must land together, or `main` goes red.
* Start only when no other ticket branch is in progress. SCRUM-18 is already merged.
* The Vercel setting is manual and applies to the whole project; change it just before merging.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Work from the repository root as before (Priority: P1)

The owner clones the repository, installs dependencies once at the root, and runs the same commands as today (`npm ci`, `npm run dev`, `build`, `lint`, `typecheck`, `test`). The web app lives in `apps/web/`; shared folders (`.github`, `.claude`, `.specify`, `specs`, `supabase`, `planning`, `scripts`) stay at the root.

**Why this priority**: Everything else depends on the app moving without breaking the daily workflow.

**Independent Test**: On a clean checkout run each command from the root; all succeed, and the app opens at `/` and `/sign-up` with the same behaviour as before.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** the owner runs `npm ci` and then lint, type check, tests and build from the root, **Then** all pass.
2. **Given** the app is running from the root, **When** the owner opens `/` and `/sign-up`, **Then** the pages behave exactly as before the move.
3. **Given** the moved files, **When** the owner runs `git log --follow` on one of them, **Then** its earlier history is shown.
4. **Given** the database commands in `CLAUDE.md`, **When** run from the root, **Then** they still work.

### User Story 2 - Automatic checks keep protecting the code (Priority: P1)

Pull requests and pushes to `main` still run the `checks` and `database` jobs under the same names, and the ESLint hook still lints files written under `apps/web`.

**Why this priority**: A restructure that silently disables linting or breaks required checks makes later work unsafe.

**Independent Test**: Open the pull request and watch CI; write a deliberate lint error into a file under `apps/web/src` and confirm it is blocked.

**Acceptance Scenarios**:

1. **Given** the pull request, **When** CI runs, **Then** jobs named `checks` and `database` pass.
2. **Given** a deliberate lint error in a file under `apps/web`, **When** Claude writes it, **Then** the hook blocks with the ESLint output.
3. **Given** tests that read files outside the app (such as `backlog-sync.test.ts`), **When** tests run, **Then** they find those files and pass.

### User Story 3 - Docs describe the new layout (Priority: P2)

A reader of `CLAUDE.md`, `README.md` and the other docs sees the new folder layout and commands, with no references to old paths. App-specific rules live in `apps/web/CLAUDE.md`; `AGENTS.md` stays at the root as a short file pointing to the app.

**Why this priority**: Stale docs mislead the owner and the AI agents that read them.

**Independent Test**: Search the docs (excluding `specs/` history) for the old paths; none are found.

**Acceptance Scenarios**:

1. **Given** the updated docs, **When** searching for old root paths such as `src/` and `tests/`, **Then** no current doc refers to them.
2. **Given** the root `CLAUDE.md`, **When** read, **Then** it holds general rules and a map of folders, and points to `apps/web/CLAUDE.md` for app rules.

### User Story 4 - Deploys keep working (Priority: P2)

The hosting project builds the app from `apps/web`: the pull request preview builds, and `main` deploys after the merge. The owner changes the hosting setting by hand just before merging.

**Why this priority**: Without it production stops deploying, but it is a manual step outside the repository.

**Independent Test**: After the owner sets the Root Directory, the preview deploys (`scripts/check-preview.sh <PR>`); after merge, the `main` deploy succeeds.

**Acceptance Scenarios**:

1. **Given** Root Directory is `apps/web`, **When** the preview builds, **Then** it succeeds.
2. **Given** the merge, **When** `main` deploys, **Then** it succeeds.

### Edge Cases

* The local `.env.local` is not committed; after the move the app expects it in `apps/web/`, so the developer copies it there. The repo only documents the copy step; it adds no fallback.
* Generated files (`.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo`) are not moved; they regenerate at the new location.
* Next.js may warn that it picked the wrong workspace root; the setting is added only if the warning appears.
* The lockfile is regenerated once at the root without changing any dependency versions.
* Until the hosting setting is changed, the pull request preview cannot build. This is accepted: the owner changes the setting just before merging and the preview is re-checked then.
* Docs in `specs/` are history and keep their old paths.



### Comment, Nhan NGUYEN Khiet, 2026-12-12T22:21+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/21

Web app moved to `apps/web` as an npm workspace; root commands, hook, CI job names and docs updated. Test cases: `planning/testcases/SCRUM-47_TestCases.md`. Manual steps for the owner (Vercel Root Directory, `.env.local` copy) are listed in the PR.

### Comment, Nhan NGUYEN Khiet, 2026-12-12T22:24+0700

Code review passed. Looks good to me. Pull request (not merged, waiting for QA): https://github.com/nguyenkhietnhan/tcgdane/pull/21, reviewed commit 399b65a.

Manual steps still to do (owner, needed for testing and merge):

* Vercel: set Root Directory to `apps/web` (keep "Include source files outside of the Root Directory" on) just before merging, then re-run the preview and `scripts/check-preview.sh 21`. The Vercel check fails until then, which is expected.
* After the merge, confirm the `main` deploy.
* Locally, copy `.env.local` into `apps/web/`.

Test cases: `planning/testcases/SCRUM-47_TestCases.md`.

---

## SCRUM-48: Add Playwright end-to-end project e2e/web with a CI job

- Type: Story; status: Done; priority: Medium
- Parent: SCRUM-5 Foundation and DevOps
- Labels: EP0, Should, infrastructure
- Created: 2026-12-12T21:58+0700; resolved: 2026-12-12T23:20+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016","value":3}}
- Link: relates to SCRUM-47

### Description

As the owner, I want a Playwright project in `e2e/web`, so that sign-up and later flows are tested end to end in a real browser.

Plan: `planning/repo-restructure-plan.md` (section 4 has the steps). Depends on the restructure ticket (apps/web).

**Acceptance criteria**

* `e2e/web` is its own workspace with `@playwright/test`, a `playwright.config.ts` (base URL from `E2E_BASE_URL`, web server started automatically, trace on first retry, screenshot on failure, Chromium only) and the folders `specs/`, `pages/`, `fixtures/`, `helpers/`.
* One page object (sign-up page) and one working spec (sign-up form validation, no email needed). Test titles start with the manual test case ID from `planning/testcases/`.
* `npm run e2e` runs it from the repo root. Vitest does not pick up Playwright files and Playwright does not pick up Vitest files.
* CI has a separate `e2e-web` job (browsers installed, local database started, report uploaded on failure). It is not a required check until it is stable.
* `.gitignore` covers `playwright-report/`, `test-results/` and `e2e/**/.auth/`; `.env.example` lists the new variables.
* `e2e/web/CLAUDE.md` states the conventions; the root CLAUDE.md and README.md list the new commands.
* A deliberately broken assertion fails the job (temporary, then undone).

**Out of scope (later tickets):** email-link sign-up test through the local mailbox, sign-in session setup (needs sign-in), mobile test project.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Run browser tests of sign-up from the repo root (Priority: P1)

As the owner, I run one command from the repository root and a real browser opens the sign-up page, fills in the form wrongly on purpose, and checks that the right error messages appear. The app starts by itself, and I need no email inbox and no Supabase keys.

**Why this priority**: This is the whole point of the ticket: a working end-to-end test project that later flows can be added to.

**Independent Test**: On a clean checkout, run `npm ci` and `npm run e2e` from the root. The sign-up validation spec passes.

**Acceptance Scenarios**:

1. **Given** a clean checkout with dependencies installed and the Chromium browser installed, **When** the owner runs `npm run e2e` from the root, **Then** the app is started automatically, the sign-up validation spec runs in Chromium and passes, and the app is stopped afterwards.
2. **Given** an app already running at the address in `E2E_BASE_URL`, **When** the owner runs the tests locally, **Then** they run against that address and do not start a second app.
3. **Given** no Supabase variables are set, **When** the validation spec runs, **Then** it still passes, because validation fails before any call to Supabase.
4. **Given** a test fails, **When** the run ends, **Then** a screenshot of the failure is kept, and a trace is kept for a retried test.
5. **Given** the spec file, **When** the owner reads its test titles, **Then** each starts with the ticket and manual test case ID it automates (`SCRUM-18 TC-008: ...` for a 7-character password, `SCRUM-18 TC-009: ...` for a malformed email), and those IDs exist in `planning/testcases/SCRUM-18_TestCases.md`.

### User Story 2 - A separate CI job runs the browser tests (Priority: P2)

As the owner, I want every pull request and push to `main` to run the browser tests in their own CI job, so that a broken sign-up page is caught without slowing or blocking the existing checks.

**Why this priority**: Tests that only run on one laptop protect little. It depends on User Story 1.

**Independent Test**: Open a pull request. The checks list shows `e2e-web` next to `checks` and `database`, and it passes.

**Acceptance Scenarios**:

1. **Given** a pull request, **When** CI runs, **Then** a job named `e2e-web` runs separately from `checks` and `database`, installs the browser, starts the local database and runs `npm run e2e`.
2. **Given** a failing test, **When** the `e2e-web` job ends, **Then** the job fails and the report and test results are uploaded as a downloadable artifact.
3. **Given** a passing run, **When** the job ends, **Then** nothing is uploaded.
4. **Given** the job is new, **When** the owner looks at the repository rules, **Then** `e2e-web` is not listed as a required check.
5. **Given** the temporary deliberately broken assertion is pushed on the ticket branch, **When** CI runs, **Then** `e2e-web` fails; after the follow-up commit that undoes it, the job passes.

### User Story 3 - Conventions are written down and the two test runners stay apart (Priority: P3)

As the owner (and as a later session of Claude), I want the layout, naming rules and commands written in the repository, so that new specs follow the same pattern and the unit tests and browser tests never run each other's files.

**Why this priority**: It keeps later tickets (email-link sign-up, sign-in setup) consistent, but nothing runs without it.

**Independent Test**: Run `npm test` and `npm run e2e`; each runs only its own files. Read `e2e/web/CLAUDE.md`, the root `CLAUDE.md` and `README.md` and find the commands.

**Acceptance Scenarios**:

1. **Given** the e2e project exists, **When** `npm test` runs, **Then** no Playwright file is picked up.
2. **Given** the unit tests exist, **When** `npm run e2e` runs, **Then** no Vitest file is picked up.
3. **Given** the pages, fixtures and helpers folders, **When** the owner browses `e2e/web`, **Then** `specs/`, `pages/`, `fixtures/` and `helpers/` all exist, including the ones that hold no code yet.
4. **Given** the new variables, **When** the owner opens `apps/web/.env.example`, **Then** it lists the variable names for the base URL and the local Supabase values the later email helper needs, with no values.
5. **Given** Playwright output folders, **When** tests run, **Then** `playwright-report/`, `test-results/` and `e2e/**/.auth/` do not show up in `git status`.

### Edge Cases

* The default port is already used by another program: locally the tests reuse a server that is already running at the base address; in CI a new server is always started.
* The browser is not installed yet: the run fails with Playwright's own message, and the docs name the install command.
* The `e2e-web` job starts a local database that the sample spec does not use; the conventions file says so, so nobody thinks the spec depends on it.
* A test title without a test case ID is not allowed by the conventions.
* Test case numbers repeat between tickets (for example `TC-001` in two files), so titles include the ticket key.
* A flaky run: one retry in CI (none locally), with the trace kept for the retried test.
* Out of scope, and therefore not tested: sign-up through the email link, sign-in session setup, mobile tests.



### Comment, Nhan NGUYEN Khiet, 2026-12-12T23:10+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/22

Adds the `e2e/web` Playwright project (sign-up validation spec, TC-008 and TC-009) and a separate `e2e-web` CI job. Test cases: `planning/testcases/SCRUM-48_TestCases.md`.

Manual step left: prove in CI that a deliberately broken assertion fails `e2e-web` (task T012), then undo it.

### Comment, Nhan NGUYEN Khiet, 2026-12-12T23:20+0700

Code review passed. Looks good to me. Pull request (not merged, waiting for QA): https://github.com/nguyenkhietnhan/tcgdane/pull/22, reviewed commit 28d2b9e5e765390dde4262831602a02987e61d7c

CI is green, including the new `e2e-web` job. A temporary broken assertion was shown to fail `e2e-web` and upload the report, then undone. No manual steps are left. Do not make `e2e-web` a required check until it is stable. Test cases: `planning/testcases/SCRUM-48_TestCases.md`.

---

## SCRUM-49: [Home] Prerender fails on "/" with Date.now() error from Supabase session load

- Type: Bug; status: Done; priority: Medium
- Parent: -
- Labels: bug
- Created: 2026-12-14T11:05+0700; resolved: 2026-12-14T16:41+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-56

### Description

**Environment**
Production (app.tcgdane.com / tcgdane.com), Vercel deployment `dpl_6Mr2HuuRpHWm89FcfCu3hE7hN1ct`, commit `290a42e` (main, PR #30), Next.js 16.5.1 with Cache Components, Node >=24. Browser/OS: Not provided.

**Preconditions**
Not provided.

**Steps to reproduce**

1. Open the home page "/" on the production deployment. (Observed in Vercel runtime errors: 2 occurrences, 1 user, 2026-12-14 03:57 UTC. Exact user actions: Not provided.)

**Actual result**
Vercel logs a runtime error for route "/". What the user saw on screen: Not provided.

```
Error: Route "/": Next.js encountered the unstable value `Date.now()` while prerendering.
at c3.__loadSession -> c3._useSession -> c3._emitInitialSession
```

The Supabase auth client reads the session during prerender.

**Expected result**
"/" renders without error. The session read happens at request time inside a `<Suspense>` boundary (or in a Client Component, or under `"use cache"`).

**Severity and priority**
Medium - the home page logs a runtime error, but the deployment is READY and the page appears to work; user impact unconfirmed.

**Attachments or logs**
Vercel runtime error group (text above); no files to attach.

**Also include (same deployment)**
`package.json` has `"engines": { "node": ">=24" }`, which auto-upgrades when a new Node major is released (Vercel build warning). Pin it to `24.x`.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Home page loads without a runtime error (Priority: P1)

A visitor, signed in or not, opens the home page. The page shows as before and the production logs record no "unstable value Date.now() while prerendering" error for it.

**Why this priority**: This is the reported bug. It adds noise to error monitoring and could hide real problems.

**Independent Test**: Build the app and open `/` (and the other pages that share the top bar); the build and server logs contain no such error.

**Acceptance Scenarios**:

1. **Given** the app is built for production, **When** the home page is prepared, **Then** no "unstable value Date.now()" error is reported.
2. **Given** a signed-out visitor, **When** they open `/`, **Then** the top bar shows the signed-out account menu and the page content is shown.
3. **Given** a signed-in user, **When** they open `/`, **Then** the top bar shows their email in the account menu.
4. **Given** the authentication service is missing or unreachable, **When** a visitor opens `/`, **Then** the page still loads and shows the signed-out menu.

### User Story 2 - Node version is pinned to 24.x (Priority: P2)

The owner wants builds to stay on Node 24 and not move to a new major version by themselves.

**Why this priority**: Vercel warns that the open range upgrades automatically; a surprise major upgrade could break builds.

**Independent Test**: Read the engine field of every package file that has one; each says 24.x, and install, build and tests still pass on Node 24.

**Acceptance Scenarios**:

1. **Given** the root, web app and e2e package files, **When** their Node engine is read, **Then** each is `24.x`.
2. **Given** Node 24, **When** install, lint, type check and tests run, **Then** they pass.

### Edge Cases

* The same error may occur on other pages, since the top bar is in the shared layout. The fix and the check cover every page, not only "/".
* The error may already be gone on the current code, because the top bar changed after the failing deployment.
* A failed session read must never block the page.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:28+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/40

The error did not reproduce on current dev; the session read now waits for the request with connection(), and engines.node is pinned to 24.x. Test cases: planning/testcases/SCRUM-49_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:41+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/40, reviewed commit bf8c9f4. Manual steps still to do: after deploy, check Vercel runtime errors for "/" and that the Node auto-upgrade warning is gone.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:46+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/40. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:53+0700

Regression on dev: the full e2e-web suite passed in CI on the dev to main pull request (64 passed, 0 failed). dev merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/41. A local run failed 2 tests because this machine has no Supabase variables and Docker was not running; the same tests passed in CI.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T16:53+0700

Follow-up ticket created from the open items: SCRUM-56 (Improvement, Low): guard account cleanup in Playwright specs that create a verified account. Linked to SCRUM-49 as Relates.

---

## SCRUM-50: [Auth] Clear the return-to cookie when sign-up or sign-in has no return path

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T13:18+0700; resolved: 2026-12-14T17:08+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-20
- Link: relates to SCRUM-57
- Link: relates to SCRUM-58

### Description

**Current behaviour**

When a guest starts sign-up from a sign-in prompt, the app saves the page they came from in the `return-to` cookie (httpOnly, one hour, holds an internal path). Only `/auth/confirm` clears it, after email verification.

**Problem or opportunity**

The cookie is not cleared in two cases, in the same browser within the hour:

1. The visitor starts sign-up with a return path and does not verify, then signs up again without a return path.
2. The visitor starts sign-up with a return path and does not verify, then signs in normally.

In both cases the next verification link opened in that browser sends them to the old path instead of the default `/?verified=1`. Impact is low: the path is validated as internal-only and expires after one hour.

**Proposed improvement**

* In the sign-up action, delete `return-to` when no valid `next` is posted.
* In the sign-in action, delete `return-to` after a successful sign-in.
* Add Vitest tests for both.

**Context**

The return path travels through email verification in a cookie because the verification email text lives in the hosted Supabase project and cannot change from the repo, so it only works in the same browser. Found in the code review of SCRUM-20 (PR #33). Files: `apps/web/src/app/sign-up/actions.ts`, `apps/web/src/app/sign-in/actions.ts`, `apps/web/src/app/auth/confirm/route.ts`.

**Benefit**

Collectors land on the right page after verifying, and stale state does not stay in the browser.

**Acceptance criteria**

* Sign-up without a valid `next` removes an existing `return-to` cookie (unit test).
* A successful sign-in removes an existing `return-to` cookie (unit test).
* Sign-up with a valid `next` still sets the cookie and verification still redirects to it (existing tests stay green).
* A verification link opened after a later sign-up without a return path, or after a normal sign-in, lands on `/?verified=1`.

**Priority:** Low. Minor edge case, no data risk, one-hour expiry.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Verification lands on the right page after a later sign-up (Priority: P1)

A visitor started sign-up from a sign-in prompt, so the app remembered the page they came from. They did not verify their email. Later, in the same browser, they sign up again from a place with no return path. When they open the verification link, they land on the default page, not the old page.

**Independent Test**: Sign up with a return path, then sign up again without one, then open the verification link in the same browser. The visitor lands on `/?verified=1`.

**Acceptance Scenarios**:

1. **Given** a remembered return path from an earlier unverified sign-up, **When** the visitor completes a new sign-up that has no valid return path, **Then** the remembered path is removed.
2. **Given** a new sign-up that has an invalid return path (for example an external address), **When** it completes, **Then** the remembered path is removed, as if no path was given.
3. **Given** a new sign-up with a valid return path, **When** it completes, **Then** the path is remembered and verification still sends the visitor to it.
4. **Given** a sign-up that fails (validation error, duplicate email, provider error), **When** the result is shown, **Then** any remembered path stays as it was.

### User Story 2 - Verification lands on the right page after a normal sign-in (Priority: P1)

A visitor started sign-up with a return path, did not verify, then signed in normally (for example with another account). Their remembered path is cleared, so a later verification link in that browser leads to the default page.

**Independent Test**: Sign up with a return path, sign in successfully, then open a verification link in the same browser. The visitor lands on `/?verified=1`.

**Acceptance Scenarios**:

1. **Given** a remembered return path, **When** the visitor signs in successfully, **Then** the remembered path is removed and they are sent to their destination as before.
2. **Given** a remembered return path, **When** a sign-in fails (wrong password) or the account is not verified, **Then** the remembered path stays.

### Edge Cases

* No remembered path exists when signing up or in: nothing changes, no error.
* The remembered path expires after one hour on its own: unchanged.
* A sign-in that carries a valid return path also removes the remembered path, since the visitor is signed in and the path in the sign-in form decides where they go.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:05+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/42

Sign-up without a valid return path and every successful sign-in now delete the `return-to` cookie, with unit tests. Test cases: planning/testcases/SCRUM-50_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:08+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/42, reviewed commit 40447c1. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:09+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/42. No automation test cases, Playwright skipped.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:12+0700

Run stopped at the regression step. PR #42 is merged into dev, but dev has NOT been merged into main.

Local regression run on dev (0ebc2ce): 13 passed, 1 failed, 18 skipped. Failing test: `regression/guest-access/guest-browsing.spec.ts` "SCRUM-20 TC-001" — `/sets` shows "Something went wrong" instead of the Sets heading. It failed on all 3 reruns.

Likely cause: environment, not SCRUM-50. `apps/web/.env.local` has no Supabase variables, so `/sets` (a database read) throws. The CI `e2e-web` job, which starts a local Supabase, passed on PR #42 and on earlier dev commits. SCRUM-50 changes only the sign-up and sign-in actions.

Needed: run the regression suite against a local Supabase (`npx supabase db start`) or confirm the CI e2e-web result on the dev merge commit, then run `/run-ticket SCRUM-50` again to continue with the dev → main pull request. No bug ticket created, since the failure looks environmental.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:24+0700

Regression run on dev against a local Supabase: 31 passed; one test (SCRUM-23 TC-004) failed once and passed 3 of 3 reruns, treated as flaky. dev merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/43 (checks green, merged without review).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:25+0700

Follow-up tickets from the SCRUM-50 review and regression run, linked as Relates:

* SCRUM-57 (Improvement, Low): guard the return-to cookie delete in sign-up and sign-in.
* SCRUM-58 (Task, Low): tidy the SCRUM-50 spec documents.
* The flaky regression test (SCRUM-23 TC-004) was added as a comment on the existing SCRUM-53 instead of a new ticket.



---

## SCRUM-51: [Set page] Show the set name in the browser tab title

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T13:58+0700; resolved: 2026-12-14T20:08+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-23
- Link: relates to SCRUM-59
- Link: relates to SCRUM-60

### Description

**Found in:** SCRUM-23 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/36, review non-blocking finding).

**Current behaviour:** Every set page (`/sets/[code]`) has the same static tab title, "Set | TCG Dane" (`export const metadata` in `apps/web/src/app/sets/[code]/page.tsx`).

**Problem or opportunity:** Tabs, browser history and bookmarks cannot tell one set from another. Task T014 of SCRUM-23 asked for the set name; it was left out because a dynamic title needs `generateMetadata` and reading `params` under Next.js 16 `cacheComponents`, which was not checked.

**Proposed improvement:** Add `generateMetadata` that awaits `params`, looks the set up with `getSet`, and returns "<Set name> | TCG Dane". For an unknown code, fall back to "Set | TCG Dane". Add a test.

**Benefit:** Collectors can tell set tabs and bookmarks apart.

**Acceptance criteria:**

* The title of `/sets/<code>` for an existing set is "<Set name> | TCG Dane".
* An unknown code still shows the not-found page and does not break the page.

**Priority:** Low - cosmetic.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Tell set tabs apart (Priority: P1)

A collector opens a set page. The browser tab, history entry and bookmark show the set's name followed by the site name, so several set pages can be told apart.

**Why this priority**: This is the whole ticket: today every set page has the same title "Set | TCG Dane".

**Independent Test**: Open the page of an existing set and read the page title.

**Acceptance Scenarios**:

1. **Given** a set named "Scarlet & Violet" exists, **When** a visitor opens its set page, **Then** the page title is "Scarlet & Violet | TCG Dane".
2. **Given** two different sets, **When** a visitor opens both, **Then** the two titles differ.
3. **Given** a set with several pages of cards, **When** a visitor opens any page of it, **Then** the title is the same.

### User Story 2 - Unknown set keeps working (Priority: P2)

A visitor opens a set page for a code that does not exist, or the set cannot be read. The page still behaves as before, and the title never breaks it.

**Why this priority**: The title lookup must not make the page worse.

**Independent Test**: Open a set page with an unknown code and check for the not-found page and the plain title.

**Acceptance Scenarios**:

1. **Given** no set has the code in the address, **When** a visitor opens it, **Then** the not-found page is shown and the title is "Set | TCG Dane".
2. **Given** the set cannot be read (for example the database is unreachable), **When** the title is worked out, **Then** it is "Set | TCG Dane" and the page shows its usual error handling.

### Edge Cases

* Unknown code: not-found page, plain title.
* Set lookup fails: plain title, no extra error from the title.
* Page number in the address (`?page=2`) does not change the title.
* Set names with special characters (such as "&") are shown as written.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:04+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/44

The set page now builds its tab title from the set name, with the plain title as fallback. Test cases: planning/testcases/SCRUM-51_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:08+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/44, reviewed commit 3c6390dcff80246fb9a0f813741bd14cb2a7c2c4. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:14+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/44. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:20+0700

Regression suite run on dev (local Supabase): 32 passed; SCRUM-24 TC-002 and SCRUM-20 TC-005 failed once and passed on 3 reruns (flaky, treated as such). dev was merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/45

### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:22+0700

Follow-up tickets created from the open items: SCRUM-59 (Improvement, Low: assert no error text in the unknown-set Playwright test) and SCRUM-60 (Task, Low: two regression tests failed once on a full local run). Both are linked to this ticket with "Relates".

---

## SCRUM-52: [Set page] Look up a set by game as well as code

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T13:58+0700; resolved: 2026-12-14T21:12+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-23
- Link: relates to SCRUM-61
- Link: relates to SCRUM-62
- Link: relates to SCRUM-63

### Description

**Found in:** SCRUM-23 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/36, review non-blocking finding).

**Current behaviour:** `card_set.code` is unique only within a game (`unique (game_id, code)`), but the database function `list_set_cards` (migration `browse_sets`) and `getSet` (`apps/web/src/lib/browse/queries.ts`) match on code alone, and `/sets/[code]` carries no game.

**Problem or opportunity:** This is harmless while only Pokémon is imported. When a second game is added, two sets with the same code would be mixed on one page, or the wrong set would open. The data model is meant to stay game-agnostic.

**Proposed improvement:** Decide how the address names the game (for example a game segment, or a code that is unique across games), then filter by game in `list_set_cards`, the `list_sets` links and `getSet`. A new migration is needed, because the applied one must not be edited.

**Benefit:** Set browsing stays correct when more games are added.

**Acceptance criteria:**

* Two sets with the same code in different games each open their own cards.
* The pgTAP tests and Playwright specs for set browsing still pass.

**Priority:** Low - no effect until a second game exists.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Same set code in two games opens the right set (Priority: P1)

When a second game is added, two sets in different games may share a code. A collector who opens a set from the list, a card page or an address must always see that game's set and its cards, never a mix or the wrong set.

**Acceptance Scenarios**:

1. **Given** game A and game B each have a set with code "x1" and different cards, **When** a visitor opens game A's set address, **Then** only game A's set name and cards are shown.
2. **Given** the same data, **When** a visitor opens game B's set address, **Then** only game B's set name and cards are shown.
3. **Given** the sets list, **When** a visitor opens a set from it, **Then** the link leads to that set's own game and code.
4. **Given** a card page, **When** a visitor follows its set link, **Then** the set of the card's own game opens.
5. **Given** a set with several pages of cards, **When** a visitor moves between pages, **Then** the game stays in the address.

### User Story 2 - Old addresses and wrong addresses keep working (Priority: P2)

A visitor with a bookmark to the old address, or a mistyped address, still gets a sensible result.

**Acceptance Scenarios**:

1. **Given** a Pokémon set with code "sv1", **When** a visitor opens the old address `/sets/sv1`, **Then** they are taken to `/sets/pokemon/sv1`.
2. **Given** no game with the name in the address, **When** a visitor opens it, **Then** the not-found page is shown.
3. **Given** a known game but no set with that code in it, even if another game has that code, **When** a visitor opens it, **Then** the not-found page is shown.

### Edge Cases

* Same code in two games: each address shows only its own set.
* Unknown game or unknown code in a known game: not-found page.
* Codes or game names with special characters stay correctly encoded in links.
* Bad, past-the-end or repeated page numbers behave as before.
* Old address `/sets/<code>` redirects to the Pokémon address, with the page number kept.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:40+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/46

Set address is now /sets/<game>/<code>; a new migration filters list_sets and list_set_cards by game; the old /sets/<code> redirects to Pokémon. Test cases: planning/testcases/SCRUM-52_TestCases.md.

Manual step: the new migration must be applied to the hosted database before this reaches production.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T20:45+0700

Code review passed (looks good to me), PR https://github.com/nguyenkhietnhan/tcgdane/pull/46, reviewed commit 9b32572 (follow-up d90bef4 fixes a comment). CI is green (checks, database, e2e-web, Vercel).

The run is paused here, before In Testing. The new migration `supabase/migrations/20261214133109_browse_sets_by_game.sql` is not applied to the hosted database, and merging this into `dev` and then `main` would break /sets and every set page on production until it is applied (the code calls `list_set_cards(game_slug, ...)` and reads `list_sets.game_slug`). The run does not apply anything to the hosted database.

Needed from the owner: apply the migration to the hosted database (or confirm it may be merged now), then run `/run-ticket SCRUM-52` again to continue with In Testing, the Playwright tests and the merge.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:12+0700

Owner confirmed the migration is applied to the hosted database. Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/46, reviewed commit 9b32572 (follow-up d90bef4). Moving to In Testing: Playwright tests next.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:23+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/46. Playwright tests reviewed and passing (11/11 in CI).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:26+0700

Regression: the full Playwright suite (including regression/) ran in the e2e-web job of the dev to main pull request: 80 passed, 0 failed. It was not run locally (the seeded specs need the local Supabase API). Pull request https://github.com/nguyenkhietnhan/tcgdane/pull/47 merged: dev was merged into main.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:27+0700

Follow-up tickets created from the open items of this ticket (all Improvements, Low, linked with Relates): SCRUM-61 (old /sets/<code> redirect once a second game exists), SCRUM-62 (tighten the card page set link and set heading locators), SCRUM-63 (unit test for the listSets row mapping).

---

## SCRUM-53: Tidy the SCRUM-23 set browsing Playwright tests

- Type: Task; status: Done; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-14T13:58+0700; resolved: 2026-12-14T21:45+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-23
- Link: relates to SCRUM-64
- Link: relates to SCRUM-65

### Description

**Found in:** SCRUM-23 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/36, Playwright review non-blocking notes).

**Goal:** Remove small weaknesses in the set browsing specs in `e2e/web/regression/sets/` and `e2e/web/tickets/SCRUM-23/`, and in `e2e/web/helpers/browse-seed.ts`.

**Scope:**

* Remove the unused `numberedCards` import from the specs that do not use it.
* TC-004 (`sets-list.spec.ts`): also check that the previous-page control shows on page 2.
* TC-014: compare the opened `/cards/<id>` address with the `href` of the clicked card link, not only the pattern.
* `seedSets`: delete the game and anything already created if a later request fails, so a failed seed leaves no rows behind.
* TC-010: close the browser contexts in a `finally` block.
* Run the seeded specs more than once in CI (for example `--repeat-each=3`) to check they are stable; they ran once so far.

**Definition of done:**

* The points above are done and the specs pass in the `e2e-web` CI job.
* No test is skipped, loosened or removed.

**Priority:** Low - the tests pass today.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - A failed seed leaves no data behind (Priority: P1)

As the developer, when preparing test data for a set browsing test fails halfway, I want everything already created to be removed, so that later runs do not see leftover sets and fail for the wrong reason.

**Acceptance Scenarios**:

1. **Given** a seed that creates a new game and sets, **When** a later request fails, **Then** the game, sets and any cards already created are deleted and the original error is still reported.
2. **Given** a seed that puts sets into an existing game, **When** a later request fails, **Then** the sets and cards it created are deleted and the existing game is left alone.
3. **Given** a seed that succeeds, **When** the test finishes, **Then** cleanup works as before.

### User Story 2 - Stronger checks in two tests (Priority: P2)

As the developer, I want the sets list test to check the previous-page control on page 2, and the card link test to compare the opened address with the link the user selected, so that these tests fail when the behaviour breaks.

**Acceptance Scenarios**:

1. **Given** more than 24 sets, **When** the visitor goes to page 2 of the Sets page, **Then** the previous-page control is shown, as well as the page text.
2. **Given** a set with a card, **When** the visitor selects the card, **Then** the address opened is exactly the address in the link they selected, not only one that matches the card address pattern.

### User Story 3 - Tidier test code (Priority: P3)

As the developer, I want unused imports removed and browser contexts always closed, so that the tests are clean and do not leak browser resources when a step fails.

**Acceptance Scenarios**:

1. **Given** the specs TC-006, TC-007, TC-009, TC-014, TC-016 and TC-019 of SCRUM-23, **When** they are read, **Then** none imports a helper it does not use.
2. **Given** the page-in-address test (TC-010), **When** a step fails, **Then** its browser contexts are still closed.

### User Story 4 - Stability is checked in CI (Priority: P3)

As the developer, I want the seeded set browsing specs to run several times in a row in CI, so that a flaky test shows up before it blocks someone else.

**Acceptance Scenarios**:

1. **Given** the end-to-end CI job, **When** it runs, **Then** the seeded specs in the sets regression folder and the SCRUM-23 ticket folder are run three times each with no automatic retries, and all runs pass.
2. **Given** the normal end-to-end run, **When** the job runs, **Then** it is unchanged.

### Edge Cases

* A seed fails after the game was created but before any set exists: the game (if the seed created it) is still deleted.
* Cleanup itself fails: the original seed error is the one reported.
* Repeated runs use unique tags, so repeats do not clash with each other.
* If the TC-004 flake still appears in the repeat run, it is raised as a separate bug; this ticket is not widened.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T17:24+0700

Related finding from SCRUM-50 (regression run on dev, after PR #42): `e2e/web/regression/sets/sets-list.spec.ts` TC-004 (24 sets per page with page controls) failed once in a full run against a fresh local Supabase, and passed 3 of 3 reruns. The earlier failed runs may have left seeded sets behind, which fits the `seedSets` cleanup point in this ticket. Worth checking seed cleanup and isolation when this is picked up, and the `--repeat-each` stability run.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:40+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/48

Seed cleanup after a failed request, stronger TC-004 and TC-014, TC-010 contexts closed in finally, unused imports removed, and a CI step that repeats the seeded specs 3 times with no retries. Test cases: planning/testcases/SCRUM-53_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:45+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/48, reviewed commit 3dc065d5eb217beff36fb3095f4d28463e47527b. Manual steps still open: T010/T011 (need the full local Supabase; CI e2e-web, including the 3x repeat step, passed).

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:45+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/48. No automation test cases, Playwright skipped.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T21:59+0700

Regression: there was no way to run the suite locally (only the database container runs), so the full e2e-web suite (tickets and regression, 3m3s) ran on the dev to main pull request https://github.com/nguyenkhietnhan/tcgdane/pull/49 and passed, together with the checks and database jobs. dev was merged into main.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:00+0700

Tickets created for the open items from code review: SCRUM-64 (Improvement, tidy naming and a duplicate check in browse-seed.ts) and SCRUM-65 (Improvement, automated check that a failed seed leaves no rows). Both are linked to this ticket (Relates).

---

## SCRUM-54: [Card page] Fetch the card once per request, not twice

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T16:03+0700; resolved: 2026-12-14T22:29+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-24
- Link: relates to SCRUM-66

### Description

**Found in:** SCRUM-24 (C-04 Item detail, basic), PR https://github.com/nguyenkhietnhan/tcgdane/pull/38

**Current behaviour:** `generateMetadata` and the page component in `apps/web/src/app/cards/[id]/page.tsx` each call `getCard` (`apps/web/src/lib/browse/card.ts`), so every card view reads the card from the database twice.

**Problem or opportunity:** It doubles database reads for each card view. The project runs on free tiers, so reads are worth saving. The page works correctly either way.

**Proposed improvement:** Wrap `getCard` in React `cache` so both calls in one request share one query.

**Benefit:** Half the database reads for card pages, with no change for the visitor.

**Acceptance criteria:**

* A card view runs one catalog query instead of two.
* The page title and the page content still show the same card.
* Unit tests, lint and type check pass.

**Priority:** Low - small saving, found in code review, not blocking.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - A card view reads the catalog once (Priority: P1)

A visitor opens a card page. The page needs the card for its title and for its content. Both use the same single read of the catalog, so each card view costs one read, not two. The visitor sees no difference.

**Why this priority**: It is the whole ticket. The project runs on free tiers, so halving reads on a busy page is worth it.

**Independent Test**: Request the same card twice within one request and count catalog reads: there is one. Request two different cards in two requests: each does its own read.

**Acceptance Scenarios**:

1. **Given** a card that exists, **When** a visitor opens its page, **Then** the catalog is read once for that view.
2. **Given** the same page view, **When** the title and the content are produced, **Then** both show the same card.
3. **Given** two separate visits, **When** the card changes in between, **Then** the second visit shows the current data (nothing is kept between requests).

### User Story 2 - Failures and missing cards behave as before (Priority: P2)

A visitor who opens an unknown card, a sealed product or a bad address still gets "not found". If the catalog cannot be read, the title falls back to a plain "Card" title and the page shows the error page, as today.

**Why this priority**: Sharing the read must not change what visitors see when something goes wrong.

**Independent Test**: With a failing read, a request for the card rejects both for the title (which handles it) and the page (which shows the error page).

**Acceptance Scenarios**:

1. **Given** an unknown id or sealed product, **When** the page is opened, **Then** "not found" is shown.
2. **Given** a failed catalog read, **When** the page is opened, **Then** the error page is shown and the tab title falls back to the generic card title.

### Edge Cases

* A bad card id never reaches the catalog (no read at all).
* Two different cards in the same request are read separately.
* A shared failed read still fails for both users of it.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:23+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/50  
getCard is wrapped in React cache so the card page runs one query per request. Test cases: planning/testcases/SCRUM-54_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:29+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/50, reviewed commit a47b50c. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:37+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/50. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:44+0700

Regression on dev passed in CI (e2e-web, PR https://github.com/nguyenkhietnhan/tcgdane/pull/51). dev merged into main. Note: a local regression run failed only because the Supabase variables are not set on this machine.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:44+0700

Follow-up created from this ticket: SCRUM-66 (Improvement, Low): check the card page not-found tests also show no card content.

---

## SCRUM-55: Tidy the SCRUM-24 card page Playwright tests

- Type: Task; status: Done; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-14T16:03+0700; resolved: 2026-12-14T23:02+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-24

### Description

**Found in:** SCRUM-24 (C-04 Item detail, basic), PR https://github.com/nguyenkhietnhan/tcgdane/pull/38, Playwright review.

**Goal:** Close the small, non-blocking findings from the review of the SCRUM-24 Playwright tests.

**Scope:**

* `e2e/web/tickets/SCRUM-24/TC-006_invalid-or-unknown-id.spec.ts`: the whole test skips without seed variables, although steps 1 and 2 (`/cards/abc`, `/cards/0`) need no database. Split it so those steps always run and only the unknown-id step is skipped.
* `e2e/web/regression/card-detail/card-page.spec.ts` (TC-004): "no price figures" is checked only as no `$` on the page. Also assert there is no `USD` or `VND` text and no digits in the Prices section.
* `e2e/web/tickets/SCRUM-24/TC-005_missing-card-fields.spec.ts`: the case allows "omitted or shown as a dash"; the test accepts only omitted. Keep it, but note it in the test comment, or accept either.
* `e2e/web/CLAUDE.md`: add one line that the card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids`.

**Definition of done:**

* The changes above are made and `npm run typecheck -w @tcgdane/e2e-web` passes.
* The card page tests still pass in CI.

**Dependencies:** None.

**Priority:** Low - polish only.

---

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Invalid card addresses are always checked (Priority: P1)

As the developer running the browser tests, I want the checks that `/cards/abc` and `/cards/0` show a not-found page to run on every machine, so that a missing database setup does not silently hide them. Only the check for a well-formed but unknown id needs the database.

**Why this priority**: It is the only change that adds coverage that is currently lost.

**Independent Test**: Run the TC-006 spec without the seed variables: the two invalid-address checks run and pass, the unknown-id check is reported as skipped. With the variables set, all three pass.

**Acceptance Scenarios**:

1. **Given** no seed variables, **When** the TC-006 spec runs, **Then** the `/cards/abc` and `/cards/0` checks run and pass, and the unknown-id check is skipped.
2. **Given** seed variables are set, **When** the spec runs, **Then** all three checks run and pass.

### User Story 2 - The Prices placeholder test rejects any price figure (Priority: P2)

As the developer, I want the TC-004 test to fail if the Prices section shows a dollar sign, the text `USD` or `VND`, or any digit, so that a price leaking in before the price feature exists is caught.

**Why this priority**: The current check (no `$`) is weaker than the case it covers.

**Independent Test**: Run TC-004: it passes on the current page ("Prices coming soon"). The Prices section contains none of `$`, `USD`, `VND` or a digit.

**Acceptance Scenarios**:

1. **Given** a card page with the placeholder, **When** the Prices section is read, **Then** the placeholder text is shown and it contains no `$`, `USD`, `VND` or digit.
2. **Given** the card's own number or set name contains digits, **When** the check runs, **Then** it looks only at the Prices section, so those digits do not fail it.

### User Story 3 - The suite documents its choices (Priority: P3)

As a future maintainer, I want the TC-005 test to say that the test case also allows a dash for a missing field while the test accepts only omission, and the e2e guide to say that card page tests reuse the browse seed helper, so that neither is rediscovered by accident.

**Why this priority**: Documentation only; no behaviour changes.

**Independent Test**: Read the TC-005 spec and `e2e/web/CLAUDE.md`.

**Acceptance Scenarios**:

1. **Given** the TC-005 spec, **When** it is read, **Then** a comment states the case allows "omitted or a dash" and the test asserts omission only.
2. **Given** `e2e/web/CLAUDE.md`, **When** it is read, **Then** one line says the card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids`.

### Edge Cases

* A test must not lose its case name or traceability (`SCRUM-24 TC-006`) when split.
* The digit check must not look at the whole page (the card number and set name may contain digits).
* Seeded data is still removed after each test that creates it.



### Comment, Nhan NGUYEN Khiet, 2026-12-14T22:57+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/52

TC-006 split, stricter TC-004 price check, TC-005 comment, e2e guide line. Test cases: planning/testcases/SCRUM-55_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-14T23:02+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/52, reviewed commit 347b933. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T23:02+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/52. No automation test cases, Playwright skipped.

### Comment, Nhan NGUYEN Khiet, 2026-12-14T23:08+0700

Regression on dev: the local run had no Supabase variables (13 passed, 29 skipped, 1 failed: guest-browsing TC-001, the /sets page needs NEXT_PUBLIC_SUPABASE_URL; it failed the same way on 3 reruns, an environment problem). The full suite passed in the e2e-web CI job on the dev to main pull request (https://github.com/nguyenkhietnhan/tcgdane/pull/53), which was then merged. dev is merged into main.

---

## SCRUM-56: [e2e] Guard account cleanup in Playwright specs that create a verified account

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T16:53+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-49

### Description

**Current behaviour**
Specs that create a test account in `beforeEach` and delete it in `afterEach` call `deleteAccount(account)` without checking that the account exists. Found in `e2e/web/regression/guest-access/home-account-menu.spec.ts` (SCRUM-49 TC-003) during the Playwright review of SCRUM-49 (PR #40). The same pattern is used by `e2e/web/regression/guest-access/signed-in-portfolio.spec.ts`, `e2e/web/regression/sign-in/return-path.spec.ts` and four specs in `e2e/web/tickets/SCRUM-20/`.

**Problem or opportunity**
If `createVerifiedAccount` throws in `beforeEach` (for example the Supabase admin API is down), `account` is undefined and `afterEach` throws a second error that hides the real cause, which makes a CI failure harder to read.

**Proposed improvement**

* In each spec, only call `deleteAccount` when the account was created (for example `if (account)`), and reset the variable so a later test never reuses a stale account.
* Optional: in `home-account-menu.spec.ts`, add a short comment that the sign-in before step 1 of TC-003 is setup, not a manual step.

**Benefit**
Developers see the real setup error when a test fails in CI.

**Acceptance criteria**

* No spec calls `deleteAccount` with an undefined account.
* The existing tests still pass in the `e2e-web` job.

**Priority:** Low - non-blocking review finding.

Found in SCRUM-49, pull request https://github.com/nguyenkhietnhan/tcgdane/pull/40

---

## SCRUM-57: [Auth] Guard the return-to cookie delete in sign-up and sign-in

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T17:24+0700; resolved: 2026-12-16T00:29+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-50
- Link: relates to SCRUM-71
- Link: relates to SCRUM-72

### Description

**Current behaviour**

Since SCRUM-50 (PR https://github.com/nguyenkhietnhan/tcgdane/pull/42), the sign-up and sign-in actions delete the `return-to` cookie.

* `apps/web/src/app/sign-up/actions.ts`: the `cookies()` call and delete sit inside the existing `try` around `signUp`.
* `apps/web/src/app/sign-in/actions.ts`: `(await cookies()).delete(...)` runs after a successful sign-in with no `try/catch`.

**Problem or opportunity**

If the cookie API ever threw:

* Sign-up: the account was already created, but the user sees the generic error. A retry then says the email is in use.
* Sign-in: the user is signed in but lands on the error page.

Very unlikely, since it needs the cookie API itself to throw. Found in the SCRUM-50 code review.

**Proposed improvement**

* Sign-up: put the cookie work in its own `try/catch`, report to Sentry without personal data, and still return the check-email state.
* Sign-in: wrap the delete in `try/catch`, report to Sentry, and continue to the redirect.
* Add Vitest tests for both (the cookie store throws, the user still gets the normal result).

**Benefit**

A cookie problem never turns a successful sign-up or sign-in into an error for the collector.

**Acceptance criteria**

* A sign-up where the cookie store throws still returns the check-email state and reports to Sentry (unit test).
* A sign-in where the cookie store throws still redirects and reports to Sentry (unit test).
* No email, password or provider text is sent to Sentry.

**Priority:** Low. Needs an unlikely failure.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - A cookie problem does not break a successful sign-up (Priority: P1)

A visitor signs up with a valid email and password. The account is created. Saving or clearing the remembered "return to" page fails for some reason. The visitor still sees the "check your email" page, not an error.

**Why this priority**: Without this, the account exists but the visitor is told it failed, and a retry says the email is already in use. The visitor is stuck on a confusing path.

**Independent Test**: Make the cookie store fail, submit a valid sign-up, and check the visitor gets the check-email result and one monitoring report with no personal data.

**Acceptance Scenarios**:

1. **Given** a valid sign-up and a cookie store that fails, **When** the visitor submits the form, **Then** the result is the check-email state for their email.
2. **Given** the same failure, **When** the failure is reported to monitoring, **Then** the report holds no email, password or provider text.
3. **Given** the cookie store works, **When** the visitor signs up with or without a return path, **Then** the behaviour is unchanged (cookie saved or cleared, check-email state).

### User Story 2 - A cookie problem does not break a successful sign-in (Priority: P2)

A collector signs in with the right credentials. Clearing the old "return to" page fails. The collector is still taken to the page they asked for, or to their portfolio, not to an error page.

**Why this priority**: The collector is already signed in, so showing an error is wrong, but it only happens on the same very unlikely failure.

**Independent Test**: Make the cookie store fail, sign in with valid credentials, and check the collector is redirected as usual and one report is sent with no personal data.

**Acceptance Scenarios**:

1. **Given** a successful sign-in and a cookie store that fails, **When** the collector submits the form, **Then** they are redirected to the requested page or `/portfolio`.
2. **Given** the same failure, **When** it is reported to monitoring, **Then** the report holds no email, password or provider text.
3. **Given** the cookie store works, **When** the collector signs in, **Then** the cookie is cleared and the redirect is as before.

### Edge Cases

* The failure happens when the cookie store is opened, not only when a cookie is written or deleted: both are covered.
* Sign-up with a valid return path (cookie saved) and without one (cookie cleared): both are covered.
* Sign-in redirects by design; the redirect must not be caught or reported as a failure.
* A wrong password, an unverified account or a failed sign-up must behave as today and must not touch the cookie guard.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T00:23+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/56

The return-to cookie work in sign-up and sign-in is now guarded; a failure goes to Sentry (error name only) and the normal result is kept. Test cases: planning/testcases/SCRUM-57_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-16T00:29+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/56, reviewed commit 40327c4. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T00:29+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/56. No automation test cases, Playwright skipped.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T00:30+0700

Follow-up tickets from the code review, both Low and linked (Relates):

* SCRUM-71 (Improvement): keep the return path check outside the sign-up cookie guard.
* SCRUM-72 (Task): test that the sign-in redirect stays outside the cookie guard.



---

## SCRUM-58: Tidy the SCRUM-50 spec documents

- Type: Task; status: Backlog; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-14T17:24+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-50

### Description

**Found in:** SCRUM-50 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/42, code review non-blocking notes).

**Goal:** Fix two small mistakes in `specs/SCRUM-50-clear-return-to-cookie/`.

**Scope:**

* `research.md`, third decision: the sentence is garbled. Reword to: "Calling delete only when the cookie exists is not required; deleting a missing cookie is harmless."
* `plan.md`, documentation tree: add `spec.md` and `checklists/`.

**Definition of done:**

* Both edits are made; no other content changes.

**Priority:** Low - documentation only.

---

## SCRUM-59: [Set page tests] Check the unknown-set test also shows no error text

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T20:21+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-51

### Description

**Found in:** SCRUM-51 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/44, Playwright review non-blocking finding).

**Current behaviour:** The regression test `SCRUM-51 TC-002` in `e2e/web/regression/sets/set-title.spec.ts` opens `/sets/<unknown code>` and only checks the "Page not found" heading and the tab title "Set | TCG Dane".

**Problem or opportunity:** The manual case (`planning/testcases/SCRUM-51_TestCases.md`, TC-002) says the page must not break ("no error"). That is not asserted, so a title lookup that adds an error message next to the not-found heading would still pass.

**Proposed improvement:** In the same test, also assert that the main content shows no error text (for example no error heading and no retry button).

**Benefit:** The test matches the case's expected result and would catch a lookup that breaks the page in a new way.

**Acceptance criteria:**

* The TC-002 test fails if an error message or retry button is visible on the unknown-set page.
* The test still passes against the current app.

**Priority:** Low - the page is covered by the heading and title checks today.

---

## SCRUM-60: [E2E] Two regression tests failed once on a full local run (SCRUM-24 TC-002, SCRUM-20 TC-005)

- Type: Task; status: Backlog; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-14T20:21+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-51

### Description

**Found in:** SCRUM-51 (regression run on `dev`, merged via pull request https://github.com/nguyenkhietnhan/tcgdane/pull/44).

**Goal:** Find out why two regression tests failed once and passed on every rerun, and make them stable if the cause is in the tests.

**What happened:** The full regression suite (`npx playwright test --project=regression` from `e2e/web`) ran against a local Supabase on `dev`: 32 passed, 2 failed.

* `regression/card-detail/card-page.spec.ts:53` - `SCRUM-24 TC-002: the set name on the card page opens the set page`.
* `regression/guest-access/signed-in-portfolio.spec.ts:18` - `SCRUM-20 TC-005: a signed-in user sees no sign-in prompt on the portfolio`. Error: `toHaveURL(/\/portfolio$/)` still saw `http://localhost:3000/sign-in` after submitting the sign-in form.

Both passed on 3 reruns in a row, and CI (`e2e-web`) was green on the same code, so they were treated as flaky. The first run also started a cold `next dev` server, with parallel workers.

**Scope:** Rerun the suite a few times, with and without a warm dev server, to see if the failures repeat. If they do, make the two tests wait for the page to be ready (see "Open a menu ... wait for the search box" in `e2e/web/CLAUDE.md`) or fix the cause in the app.

**Definition of done:**

* The cause is written on this ticket.
* Either the two tests are stable over repeated full runs, or there is a decision that no change is needed.

**Priority:** Low - not seen in CI; one local run.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T17:21+0700

Seen again during SCRUM-28 (PR https://github.com/nguyenkhietnhan/tcgdane/pull/70): on a local `next dev` server, SCRUM-24 TC-002 failed every time (4 runs). Clicking the set name on the card page stayed on /cards/<id>; the trace shows the request for the set page never completed within 5 s. It passed in CI on a production build.

---

## SCRUM-61: [Set page] Decide how the old /sets/<code> address works once a second game exists

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T21:27+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-52

### Description

**Found in:** SCRUM-52 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/46, code review non-blocking finding).

**Current behaviour:** `apps/web/next.config.ts` has a `redirects()` rule that sends `/sets/:code` to `/sets/pokemon/:code` (temporary, HTTP 307, query string kept). It is covered by `apps/web/tests/browse/sets-redirect.test.ts`.

**Problem or opportunity:** The default game "pokemon" is hardcoded. Once a second game is added, an old `/sets/<code>` bookmark for that game goes to the Pokémon address and shows not-found. Any other single segment under `/sets/` also redirects once before not-found. The redirect was made temporary on purpose because the default game may change (SCRUM-52 spec clarification).

**Proposed improvement:** Decide how old addresses are resolved when a second game exists (for example look the code up across games and redirect only when exactly one game has it, or remove the redirect after a set time), keep Pokémon bookmarks working, and update the test.

**Benefit:** Old links stay correct when more games are added.

**Acceptance criteria:**

* An old `/sets/<code>` address for a Pokémon set still reaches `/sets/pokemon/<code>`.
* The chosen rule for a code that exists in another game, or in several games, is written down and tested.
* The redirect test and the set-browsing Playwright specs pass.

**Priority:** Low - no effect until a second game exists.

---

## SCRUM-62: [E2E] Tighten the card page set link and set heading locators

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T21:27+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-52

### Description

**Found in:** SCRUM-52 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/46, Playwright review non-blocking findings).

**Current behaviour:** `e2e/web/pages/card.page.ts` defines `setLink` as `main.getByRole("link")`, which matches any link in the card page's main area; it works only because the page has one link. `e2e/web/pages/sets.page.ts` `setHeading(name)` matches the heading name as a substring.

**Problem or opportunity:** A new link on the card page would make `setLink` fail with a strict-mode violation in several specs. The substring match in `setHeading` could match a set whose name only contains the expected name.

**Proposed improvement:** Scope `setLink` by name or a test id, use `exact: true` in `setHeading`, and rerun the Playwright suite.

**Benefit:** The page objects stay correct when the pages grow.

**Acceptance criteria:**

* `CardPage.setLink` matches only the set link.
* `SetsPage.setHeading` matches the exact set name.
* `npm run typecheck -w @tcgdane/e2e-web` and the `e2e-web` CI job pass, with no test skipped, loosened or removed.

**Priority:** Low - the tests pass today.

---

## SCRUM-63: [Set page] Add a unit test for the listSets row mapping

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T21:27+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-52

### Description

**Found in:** SCRUM-52 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/46, code review non-blocking finding).

**Current behaviour:** `listSets` in `apps/web/src/lib/browse/queries.ts` maps the database columns `game_slug`, `code`, `name`, `release_date`, `card_count` and `total_count` to `SetSummary` and a total. Only pgTAP and Playwright cover it; no Vitest test does.

**Problem or opportunity:** A wrong column name in the mapping would show up only in the browser tests.

**Proposed improvement:** Add a Vitest test in `apps/web/tests/browse/` that mocks the Supabase client's `rpc` result and checks the mapped values, the total, and the empty result.

**Benefit:** A mapping mistake fails fast in `npm test`.

**Acceptance criteria:**

* A test checks that every field of a row is mapped (including `gameSlug`).
* A test checks the total from the first row and a total of 0 for no rows.
* `npm test` passes.

**Priority:** Low - covered by e2e today.

---

## SCRUM-64: [E2E seed helper] Tidy naming and duplicate check in browse-seed.ts

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T21:59+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-53

### Description

**Found in:** SCRUM-53 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/48, code review, non-blocking).

**Current behaviour:** In `e2e/web/helpers/browse-seed.ts`, `createSeed` has an inner `const made` (the product rows) that shadows its `made` parameter (the record of what was created). It works, because the outer one is not used after that point. `removeSets` also checks `seed.setIds.length > 0` twice, and the file header comment runs long.

**Problem or opportunity:** The shadowed name is confusing and easy to break when the function is changed later; the seed cleanup depends on the outer `made`.

**Proposed improvement:** Rename the inner variable to `productRows`, merge the two `setIds.length > 0` checks in `removeSets`, and shorten the header comment.

**Benefit:** The developer who changes the seed helper next is less likely to break the failed-seed cleanup.

**Acceptance criteria:**

* No variable in `createSeed` shadows the `made` parameter.
* `removeSets` checks `seed.setIds.length > 0` once.
* Lint and type check pass and the set browsing specs still pass in the `e2e-web` CI job.
* No test is skipped, loosened or removed.

**Priority:** Low - code tidiness only; the tests pass today.

---

## SCRUM-65: [E2E seed helper] Add an automated check that a failed seed leaves no rows

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T21:59+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-53

### Description

**Found in:** SCRUM-53 (pull request https://github.com/nguyenkhietnhan/tcgdane/pull/48, code review, non-blocking).

**Current behaviour:** `seedSets` in `e2e/web/helpers/browse-seed.ts` now deletes what it created if a later request fails, and never deletes a game that existed before. This is the only new logic in SCRUM-53 and nothing tests it automatically. The manual check (task T011 in `specs/SCRUM-53-tidy-set-browsing-tests/tasks.md`) was not run, because only the database container ran locally.

**Problem or opportunity:** A later change to the helper could break the cleanup without any test failing, and leftover rows may make set browsing tests flaky (see the TC-004 failure seen once in the SCRUM-50 regression run).

**Proposed improvement:** Add a test that makes one seed request fail on purpose, for a new game and for an existing game, and checks that no rows from the run remain and that the existing game is kept.

**Benefit:** The developer is told at once if the seed cleanup stops working.

**Acceptance criteria:**

* A test fails a seed after the game and sets were created, for a new game, and checks that the game, sets and cards from that run are gone and the original error is reported.
* A test does the same for a seed into an existing game and checks that the existing game is still there.
* The tests run in the `e2e-web` CI job and no test is skipped, loosened or removed.

**Priority:** Low - the cleanup was checked in CI only through normal runs.

---

## SCRUM-66: [Card page tests] Check the not-found tests also show no card content

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-14T22:44+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-54

### Description

**Found in:** SCRUM-54, PR https://github.com/nguyenkhietnhan/tcgdane/pull/50

**Current behaviour:** The Playwright tests for an unknown or bad card address (`e2e/web/regression/card-detail/card-title-and-not-found.spec.ts`, SCRUM-54 TC-002, and `e2e/web/tickets/SCRUM-54/TC-005_bad-card-address.spec.ts`, SCRUM-54 TC-005) only check that the "Page not found" heading is visible.

**Problem or opportunity:** They would not notice if card content were shown next to the heading, or if the page answered with the wrong HTTP status. Similar to SCRUM-59, which covers the set page tests.

**Proposed improvement:** Also assert that no card content is shown (no level-1 card heading and no "Prices" section) and, if the page gives a 404 for it, the response status.

**Benefit:** A not-found regression on the card page is caught by the tests.

**Acceptance criteria:**

* Both tests assert that no card name or "Prices" section is shown.
* Both tests assert the response status, if the page answers 404 for these addresses.
* The tests still pass in the `e2e-web` job.

**Priority:** Low - hardening of existing tests, found in the Playwright review, not blocking.

---

## SCRUM-67: [CI] Automatic build version tag when dev is merged into main

- Type: Task; status: Done; priority: Medium
- Parent: -
- Labels: -
- Created: 2026-12-14T23:36+0700; resolved: 2026-12-15T00:25+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-68
- Link: relates to SCRUM-69
- Link: relates to SCRUM-70

### Description

**Goal**

Every merge into `main` gets a stable build version (0.2.15, 0.2.16, ...) and every merge into `dev` gets a pre-release version of the next stable build (0.2.15-dev.1, 0.2.15-dev.2, ...). Both are visible in the app and traceable to a git tag, so a smoke test can name the exact build. Old builds keep their numbers too (backfill below).

**How the numbers work**

If the latest stable tag is `v0.2.14`, the next stable build is 0.2.15:

* Ticket merged into `dev` -> `v0.2.15-dev.1`, then `-dev.2`, `-dev.3`, ...
* `dev` merged into `main` -> `v0.2.15` (stable), and the dev counter restarts at `v0.2.16-dev.1`.
* After a minor bump (0.3.0) the next dev builds are `v0.3.1-dev.1`.
* Production shows stable numbers only. Semver order holds: `0.2.15-dev.3` < `0.2.15`.

**Scope**

* **Backfill stable tags by hand (one time, not done by the workflow).** Create annotated tags on the old merges into `main` and push them only after the list is reviewed:

    * Sprint 0, every merge to `main` up to PR #24, in the order they landed (21 merges): `v0.1.0` = PR #1 (`432a363`), v0.1.1 = #2 (`20c1505`), v0.1.2 = #4 (`d6adf02`), v0.1.3 = #6 (`d786b87`), v0.1.4 = #7 (`f500f22`), v0.1.5 = #8 (`717a705`), v0.1.6 = #9 (`ba5f3be`), v0.1.7 = #10 (`a0d2e9d`), v0.1.8 = #11 (`df61cf8`), v0.1.9 = #12 (`93e4beb`), v0.1.10 = #13 (`d640ddd`), v0.1.11 = #14 (`bd6e019`), v0.1.12 = #15 (`5373abc`), v0.1.13 = #16 (`2e6db0b`), v0.1.14 = #17 (`45368b5`), v0.1.15 = #19 (`7db6f2d`), v0.1.16 = #18 (`15e5f33`), v0.1.17 = #20 (`e8c66e1`), v0.1.18 = #21 (`466d40e`), v0.1.19 = #22 (`dd479de`), `v0.1.20` = #24 (`a5b8fc7`, end of sprint 0). Direct commits to `main` get no tag.
    * Sprint 1, the 15 `dev` to `main` merges: `v0.2.0` = PR #25 (`7d06a72`), v0.2.1 = #27 (`8477aaf`), v0.2.2 = #28 (`e5c6caf`), v0.2.3 = #30 (`290a42e`), v0.2.4 = #32 (`ae7a3c4`), v0.2.5 = #34 (`1cf6186`), v0.2.6 = #37 (`a06b294`), v0.2.7 = #39 (`611e4e2`), v0.2.8 = #41 (`7813602`), v0.2.9 = #43 (`8833f86`), v0.2.10 = #45 (`d52bc13`), v0.2.11 = #47 (`d0b4e98`), v0.2.12 = #49 (`f52d07b`), v0.2.13 = #51 (`847fd1f`), `v0.2.14` = #53 (`3ab0e73`, the whole sprint 1 build, used for the production smoke test).
    * Optionally create a GitHub Release for each stable tag (`gh release create --verify-tag`), with only `v0.2.14` marked latest.
    
* **Backfill pre-release tags by hand (one time).** Sprint 0 has none, because its merges went straight to `main`. Sprint 1 has 19 dev builds, the first-parent commits on `dev` after the branch point `7f5970a`, grouped by the release they went into. Tags only, no GitHub Releases:

    * `v0.2.0-dev.1` = `9d5c823` (merge update-skill into dev), `v0.2.0-dev.2` = `698c766` (merge update-skill into dev), `v0.2.0-dev.3` = `bd51017` (PR #23, SCRUM-21)
    * `v0.2.1-dev.1` = `d0b620a` (PR #26, SCRUM-19)
    * `v0.2.2-dev.1` = `fc5561b` (direct commit: run-ticket merges dev to main via PR)
    * `v0.2.3-dev.1` = `1e6d426` (PR #29, SCRUM-18)
    * `v0.2.4-dev.1` = `2840603` (PR #31, SCRUM-22)
    * `v0.2.5-dev.1` = `e3ae936` (PR #33, SCRUM-20)
    * `v0.2.6-dev.1` = `cdd6b62` (PR #35, run-ticket skill), `v0.2.6-dev.2` = `cd0d17a` (PR #36, SCRUM-23)
    * `v0.2.7-dev.1` = `8a0b171` (direct commit: run-ticket links open-item tickets), `v0.2.7-dev.2` = `1f45fb4` (PR #38, SCRUM-24)
    * `v0.2.8-dev.1` = `7ceb42c` (PR #40, SCRUM-49)
    * `v0.2.9-dev.1` = `0ebc2ce` (PR #42, SCRUM-50)
    * `v0.2.10-dev.1` = `e2e5a5c` (PR #44, SCRUM-51)
    * `v0.2.11-dev.1` = `4d2d175` (PR #46, SCRUM-52)
    * `v0.2.12-dev.1` = `3f60a1e` (PR #48, SCRUM-53)
    * `v0.2.13-dev.1` = `07ce0cc` (PR #50, SCRUM-54)
    * `v0.2.14-dev.1` = `cb6fe9e` (PR #52, SCRUM-55)
    
* Add `.github/workflows/release.yml`:

    * Runs on `push` to `main` and `push` to `dev`.
    * Finds the highest stable tag (matching `^v[0-9]+\.[0-9]+\.[0-9]+$`, sorted by version, so pre-release tags never count as the base) and computes `next` = base with the patch bumped.
    * On `main`: pushes the stable tag `v<next>` and creates a GitHub Release. The first automatic release is `v0.2.15`. Commits nothing to `main`.
    * On `dev`: counts the existing `v<next>-dev.*` tags and pushes `v<next>-dev.<count+1>`. No GitHub Release.
    * A `concurrency` group serializes runs so two quick merges cannot claim the same number.
    
* Add a manual `workflow_dispatch` trigger with a `bump` input (patch, minor, major) for sprint-end bumps (sprint 2 starts at 0.3.0).
* Expose the version to the app at build time as `NEXT_PUBLIC_APP_VERSION`. Show it in the footer and use it as the Sentry `release`. The Vercel preview of `dev` shows the pre-release version.
* Handle the race between the Vercel build and the tag, on `main` and on `dev`: the build script asks the GitHub API for the tag on `VERCEL_GIT_COMMIT_SHA`, falling back to the short commit SHA. The release job triggers a Vercel redeploy hook if the build was made without the tag (needs Vercel deploy hooks stored as secrets, one for production and one for the `dev` preview).
* Document the process in `CLAUDE.md`; add the variable names to `apps/web/.env.example`.

**Definition of done**

* `git tag` lists `v0.1.0` to `v0.1.20`, `v0.2.0` to `v0.2.14` and the 19 pre-release tags above on the commits above.
* Merging a ticket into `dev` creates `v<next>-dev.N`, with N counting up from 1.
* Merging `dev` into `main` creates the next stable tag (first one `v0.2.15`) and a GitHub Release, once per merge, and the dev counter restarts for the following version.
* Running the workflow by hand with `minor` creates the next minor tag.
* The version shown in the production footer matches the latest GitHub Release and its commit; the `dev` preview footer shows the latest pre-release tag.
* Sentry events carry the version as the release.
* Lint, type check and tests are green.

**Dependencies:** F-04 (app shell and Sentry), Done.

**Priority:** Medium - not needed for the sprint goal, but makes builds traceable for smoke tests.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Name the exact build in a smoke test (Priority: P1)

The owner merges a ticket into `dev` or `dev` into `main`, then opens the deployed app and reads the build version in the page footer. The same version exists as a git tag on the merged commit, so the owner can say precisely which build was tested.

**Why this priority**: This is the purpose of the ticket: traceable builds.

**Independent Test**: Merge a change into `dev`; check that a pre-release tag exists on that commit and that the `dev` preview footer shows it. Merge `dev` into `main`; check the stable tag, the GitHub Release, and the production footer.

**Acceptance Scenarios**:

1. **Given** the latest stable tag is `v0.2.14`, **When** a ticket is merged into `dev`, **Then** the tag `v0.2.15-dev.1` is created on the merge commit; the next merge creates `v0.2.15-dev.2`.
2. **Given** `v0.2.15-dev.3` exists, **When** `dev` is merged into `main`, **Then** `v0.2.15` is created on the merge commit with a GitHub Release, and the next merge into `dev` creates `v0.2.16-dev.1`.
3. **Given** a deployed build, **When** a visitor opens any page, **Then** the footer shows the version of that build: the stable number in production, the pre-release number on the `dev` preview.
4. **Given** pre-release tags exist, **When** the next stable version is computed, **Then** pre-release tags are never used as the base, and `0.2.15-dev.3` sorts below `0.2.15`.

### User Story 2 - Two quick merges never share a number (Priority: P1)

Two merges happen within seconds. Each gets its own tag; none is skipped or reused.

**Why this priority**: A duplicated number makes the traceability worthless.

**Independent Test**: Unit test of the next-version computation over a tag list; the workflow serializes runs.

**Acceptance Scenarios**:

1. **Given** two pushes to `dev` in quick succession, **When** the release runs, **Then** it runs one at a time and the tags are consecutive.

### User Story 3 - Sprint-end bump by hand (Priority: P2)

At the end of a sprint the owner runs the release workflow by hand and picks patch, minor or major, so the next sprint starts at a new minor (0.3.0).

**Why this priority**: Needed once per sprint, not per merge.

**Independent Test**: Unit test of the bump; run the workflow manually after merge.

**Acceptance Scenarios**:

1. **Given** the latest stable tag is `v0.2.15`, **When** the owner runs the workflow on `main` with `minor`, **Then** `v0.3.0` is created with a GitHub Release.
2. **Given** `v0.3.0` is the latest stable tag, **When** a ticket is merged into `dev`, **Then** the tag is `v0.3.1-dev.1`.

### User Story 4 - Errors are traceable to a build (Priority: P2)

Every error event sent to the error-monitoring service carries the build version as its release, so the owner knows which build produced it.

**Why this priority**: Makes the version useful beyond smoke tests.

**Independent Test**: Unit test that the monitoring options carry the version value.

**Acceptance Scenarios**:

1. **Given** a build with a version, **When** an error is reported from the browser, server or edge runtime, **Then** the event's release equals that version.

### User Story 5 - Old builds keep their numbers (Priority: P2)

The owner can review the full list of historical tags (v0.1.0 to v0.1.20, v0.2.0 to v0.2.14 and 19 pre-release tags) and push them once, so history and the first automatic release (`v0.2.15`) line up.

**Why this priority**: The automatic numbering needs `v0.2.14` as its base, but the tags are created by the owner by hand, not by the workflow.

**Independent Test**: A dry-run list shows each tag with its commit; every commit exists in the repository.

**Acceptance Scenarios**:

1. **Given** the backfill list, **When** the owner reviews it, **Then** it contains 21 + 15 stable tags and 19 pre-release tags, each on the commit named in the ticket.
2. **Given** the tags are pushed, **When** the workflow next runs on `main`, **Then** the first automatic release is `v0.2.15`.

### Edge Cases

* The build starts before the tag exists: the app falls back to the short commit identifier, and the release job asks the host to redeploy so the footer later shows the tag.
* The tag lookup fails (network, rate limit): the build still succeeds, showing the short commit identifier.
* Local development with no version: the footer shows a neutral placeholder and nothing breaks.
* No stable tag exists at all (backfill not pushed): the workflow stops with a clear message instead of inventing a number.
* A manual `minor` or `major` run on `dev`: the pre-release counter restarts for the new base (`v0.3.1-dev.1` after `v0.3.0`).
* The redeploy secrets are absent: the step is skipped with a warning; the release still succeeds.
* A re-run after a partial failure (tag pushed, Release missing) must not create a second tag for the same commit.



### Comment, Nhan NGUYEN Khiet, 2026-12-15T00:20+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/54

Release workflow, build version lookup, footer, Sentry release and a backfill dry-run script. Test cases: planning/testcases/SCRUM-67_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-15T00:25+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/54, reviewed commit a41ccf7.

Manual steps still to do (owner): create two Vercel deploy hooks and store them as the repository secrets VERCEL_DEPLOY_HOOK_PROD and VERCEL_DEPLOY_HOOK_DEV; review and push the historical tags (bash scripts/backfill-version-tags.sh prints the commands).

### Comment, Nhan NGUYEN Khiet, 2026-12-15T00:30+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/54. Playwright tests reviewed and passing.

### Comment, Nhan NGUYEN Khiet, 2026-12-15T00:40+0700

Regression result: run through the CI of the dev -> main pull request (full e2e suite with a local Supabase): green after one rerun. The first run failed once in the "repeat" step on SCRUM-23 TC-004 (unrelated, passed on rerun, treated as flaky). A local run could not be used because no local Supabase API was available here (the /sets tests need it).

Pull request https://github.com/nguyenkhietnhan/tcgdane/pull/55 merged: dev was merged into main.

Note: the Release workflow fails on pushes to dev and main with "No stable tag (vX.Y.Z) exists; push the backfill tags first" until the owner pushes the historical tags (bash scripts/backfill-version-tags.sh prints the commands). The Vercel deploy hook secrets are also still to be created.

### Comment, Nhan NGUYEN Khiet, 2026-12-15T00:41+0700

Open items found in this ticket, created and linked (Relates): SCRUM-68 (Improvement, tag lookup limited to 500 tags), SCRUM-69 (Bug, flaky SCRUM-23 TC-004 e2e test in the repeat run), SCRUM-70 (Improvement, footer e2e test should not open a page that needs the database).

---

## SCRUM-68: [Build version] Tag lookup reads at most 500 tags and then shows the commit

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-15T00:41+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-67

### Description

**Current behaviour**

The build looks up the tag of the built commit in `apps/web/src/lib/release/app-version.ts`. It pages through GitHub's `/repos/{repo}/tags` list, at most 5 pages of 100 tags (500 tags), and uses the 7-character commit SHA when the commit's tag is not found. Found in SCRUM-67 (PR #54).

**Problem or opportunity**

There are about 55 tags today and one more is added per merge, so it works now. Once the newest tag is past page 5, or if the listing order puts it there, the footer and the Sentry `release` silently show the commit instead of the tag. The plan (research R5 of SCRUM-67) named `git/matching-refs`, which has no such limit.

**Proposed improvement**

Ask for the tag of the built commit directly (git `matching-refs`, or the tags that point at the SHA) instead of listing all tags, keeping the short-SHA fallback on any error.

**Benefit**

The version stays correct as tags accumulate, for the owner who reads the footer in smoke tests and Sentry reports.

**Acceptance criteria**

* With more than 500 tags in the repository, the build still finds the tag of its commit.
* A failed or rate-limited lookup still gives the short commit SHA and does not fail the build.
* A unit test covers more than 500 tags.

**Files:** `apps/web/src/lib/release/app-version.ts`, `apps/web/tests/release/app-version.test.ts`.

**Priority:** Low - works today, degrades later.

---

## SCRUM-69: [Sets] SCRUM-23 TC-004 e2e test fails once in the repeat run

- Type: Bug; status: Done; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-15T00:41+0700; resolved: 2026-12-17T15:36+0700
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-67
- Link: duplicates SCRUM-74

### Description

**Environment:** GitHub Actions `e2e-web` job on the `dev` to `main` pull request https://github.com/nguyenkhietnhan/tcgdane/pull/55 (run 49349088363), local Supabase, commit of `dev` after SCRUM-67.

**Preconditions:** the step "Repeat the seeded set browsing tests" runs `regression/sets` and `tickets/SCRUM-23` three times each with `--repeat-each=3 --retries=0`.

**Steps to reproduce**

1. Run the `e2e-web` CI job (or `npm run e2e -w @tcgdane/e2e-web -- regression/sets tickets/SCRUM-23 --repeat-each=3 --retries=0` against a local Supabase).
2. Watch `regression/sets/sets-list.spec.ts` test `SCRUM-23 TC-004: the Sets page shows 24 sets per page with page controls`.

**Actual result:** one of the repeats failed (77 passed, 1 failed) with

```
Error: expect(received).not.toContain(expected) // indexOf
```

at `regression/sets/sets-list.spec.ts:35`. Rerunning the failed job passed. Found while running SCRUM-67; unrelated to that ticket's changes.

**Expected result:** the test passes on every repeat.

**Likely cause (not confirmed):** tests run in parallel against one database and the test asserts on the Sets list while other tests seed sets, so another test's sets can appear on the page.

**Severity and priority:** Low - flaky test, passes on rerun, no product impact.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T15:34+0700

This is a duplicate of SCRUM-74: the same test (SCRUM-23 TC-004) and the same failure. SCRUM-74 has the current numbers, cause and suggested fix, so please track it there.

---

## SCRUM-70: [Footer] Footer e2e test should not open a page that needs the catalog database

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-15T00:41+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-67

### Description

**Current behaviour**

The Playwright test `SCRUM-67 TC-003` (`e2e/web/regression/footer/build-version.spec.ts`) opens `/` and then `/sets` to check the footer version. `/sets` reads the catalog database. Found in the SCRUM-67 Playwright review.

**Problem or opportunity**

Without Supabase variables `/sets` throws and shows the error page. The test still passes only because the footer sits in the root layout around the error page, so the test depends on that detail.

**Proposed improvement**

Open a page that needs no database (for example `/explore`) in step 3, and update the case file `planning/testcases/SCRUM-67_TestCases.md` (TC-003 step 3) to match.

**Benefit**

The footer test stays independent of the catalog, for the developer running e2e locally.

**Acceptance criteria**

* TC-003 step 3 opens a page with no database read.
* The test case file and the spec name the same page.
* The spec passes with and without Supabase variables.

**Priority:** Low - works as is.

---

## SCRUM-71: [Auth] Keep the return path check outside the sign-up cookie guard

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-16T00:30+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-57

### Description

**Current behaviour**

Since SCRUM-57 (PR https://github.com/nguyenkhietnhan/tcgdane/pull/56), `apps/web/src/app/sign-up/actions.ts` wraps the `return-to` cookie work in its own `try/catch`. The call `safeReturnPath(formData.get("next"))` now runs inside that `try`.

**Problem or opportunity**

If `safeReturnPath` ever threw, the failure would be reported to Sentry as a cookie failure ("sign-up return cookie failed") and the stale cookie would stay in place. The guard should cover only the cookie store calls. `safeReturnPath` is a pure helper, so this is very unlikely. Found in the SCRUM-57 code review.

**Proposed improvement**

* Compute `next` before the `try`, so the guard covers only `cookies()`, `set` and `delete`.
* Keep the existing tests green.

**Benefit**

A failure is reported under the right cause, and the guard stays as narrow as SCRUM-57 intended.

**Acceptance criteria**

* `safeReturnPath` is called outside the cookie `try/catch` in the sign-up action.
* A sign-up where the cookie store throws still returns the check-email state and reports to Sentry (existing tests pass).

**Priority:** Low. Needs an unlikely failure.

---

## SCRUM-72: [Auth] Test that the sign-in redirect stays outside the cookie guard

- Type: Task; status: Backlog; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-16T00:30+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-57

### Description

**Goal**

Add a unit test showing that the redirect in the sign-in action is not caught by the cookie guard added in SCRUM-57 (PR https://github.com/nguyenkhietnhan/tcgdane/pull/56).

**Scope**

`apps/web/tests/sign-in-actions.test.ts` tests the intended redirect, but no test would fail if `redirect(...)` or `safeReturnPath(...)` were moved inside the `try/catch` in `apps/web/src/app/sign-in/actions.ts`. The redirect throws by design, so catching it would report it to Sentry as a cookie failure.

**Definition of done**

* A test where the cookie store works and `redirect` throws: the action ends with the redirect and Sentry gets no report (the SCRUM-57 test "does not report the redirect when the cookie store works" is the starting point; check it fails if the redirect is moved inside the guard).
* A test with a valid `next` path and a working cookie store: the redirect goes to that path and nothing is reported.
* `npm run lint`, `npm run typecheck` and `npm test` pass.

**Dependencies**

None. Found in the SCRUM-57 code review.

**Priority:** Low. Test gap only.

---

## SCRUM-73: [Build] Clear the Vercel build warnings on dev (Node version, typeless package)

- Type: Task; status: Done; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-16T01:02+0700; resolved: 2026-12-16T01:12+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-74

### Description

**Goal**
Remove the warnings we can fix in the Vercel build log, and record the one we cannot.

**Scope**

* **Node version mismatch:** the Vercel Project Settings say Node 26.x, while `engines` in package.json says 24.x, so Vercel prints the warning 3 times per build. Set the Vercel Node.js Version to 24.x (a dashboard change) and confirm the warning is gone.
* **MODULE_TYPELESS_PACKAGE_JSON:** `npm run build` runs `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/build.ts`, which hides the warning. Make the module type explicit (for example `"type": "module"` in apps/web/package.json, after checking that the config files and other scripts still load), then drop the flag. Check `npm run build`, lint, typecheck and tests.
* `npm warn Unknown env config "cache-dir"` (2 times): not set anywhere in the repo, so it is probably injected by Vercel's build environment. Confirm that, and note it as known and not fixable here.

**Definition of done**

* A new Vercel build of dev shows no Node version warning, and the build script no longer needs the MODULE_TYPELESS_PACKAGE_JSON flag.
* Lint, typecheck, tests and `npm run build` pass locally and in CI.
* The `cache-dir` warning is documented (cause and decision) in the ticket.

**Dependencies**
Access to Vercel Project Settings (owner). Build log: deployment dpl_pnCwztw8asHXxrwvfytdCMwSMh5F (dev, commit 85ac5b5, build version 0.2.16-dev.6).

**Priority**
Low - cosmetic noise, the build succeeds.

---

**User Scenarios & Testing (from spec.md after clarify)**

**User Story 1 - No module-type warning, no suppression flag (P1).** The owner (and CI) runs the build and the helper scripts. The module type of the web app is stated explicitly, so Node no longer prints the typeless-package warning and no command needs a flag to hide it.

1. Given the web app declares its module type, when `npm run build` runs, then it completes successfully with no module-type warning.
2. Given the flag is removed from the `build`, `import:catalog` and `time:search` scripts and from the release workflow, when each script runs, then it still starts and behaves as before, with no warning.
3. Given config files and tests that used CommonJS-only features (such as `__dirname`), when lint, typecheck and tests run locally and in CI, then they all pass.

**User Story 2 - Vercel build log has no Node version warning (P2).** The owner sets the Vercel project Node.js Version to 24.x so it matches `engines`.

1. Given the project Node.js Version is 24.x, when a new `dev` build runs, then its log shows no Node version warning.

**User Story 3 - The** `cache-dir` warning is documented (P3).

1. Given a search of the repository for `cache-dir`, when it finds no setting, then a ticket comment records that the warning is assumed to come from the Vercel build environment, is not fixable here, and is left as is.

**Edge Cases**

* Config or test files written for CommonJS (`vitest.config.ts` and two tests use `__dirname`) must keep working once the module type is explicit; replace the CommonJS-only usage only where something breaks.
* The release workflow runs `next-version.ts` outside `npm`; it must run without the flag too.
* The Vercel setting cannot be verified before merge; it is listed as a manual step.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:08+0700

`npm warn Unknown env config "cache-dir"` (2 times per build): known, not fixable here.

* Cause: the repository does not set `cache-dir` anywhere (searched all tracked files; no `.npmrc` at the root or in `apps/web`, none in the workflows or `vercel.json`). It is therefore assumed to be injected by Vercel's build environment (an npm env config that the npm version used there does not know). This is an assumption: it cannot be proven from the repository.
* Decision: leave as is. Nothing to change in the repo; no ticket needed unless Vercel's build image changes.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:08+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/57

Explicit module type (`"type": "module"`) in apps/web, `--disable-warning` flag removed from scripts and release workflow. Test cases: planning/testcases/SCRUM-73_TestCases.md. Manual step for the owner: set the Vercel Node.js Version to 24.x.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:12+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/57, reviewed commit f2536ebd1f66b84b1560936c3e0c8a821f488a3f. Manual step still to do (owner): set the Vercel Node.js Version to 24.x and check the next dev build log.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:16+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/57. No automation test cases, Playwright skipped. Still to do (owner): set the Vercel Node.js Version to 24.x, then check that the next dev build log has no Node version warning.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:16+0700

Open item ticketed: SCRUM-74 (Bug, Low): flaky sets pagination e2e test seen in this PR's CI. Not ticketed (not worth a ticket): the two tests that still use `__dirname` (Vitest injects it).

### Comment, Nhan NGUYEN Khiet, 2026-12-16T01:28+0700

Verified on a new Vercel build of dev after the owner set the Node.js Version to 24.x: deployment dpl_4zV37EUWFCeB6Ushj7wLNbrTmaCL (commit 5f7d394, build version 0.2.16-dev.7, state READY).

* Node version warning: gone (it appeared 3 times in the build before).
* MODULE_TYPELESS_PACKAGE_JSON: gone; the build runs plain `node scripts/build.ts`.
* `npm warn Unknown env config "cache-dir"`: still printed 2 times, as documented above (Vercel build environment, left as is).

All Definition of Done items are met.

---

## SCRUM-74: [Sets] Sets pagination e2e test is flaky: page 2 repeats sets from page 1

- Type: Bug; status: Done; priority: Medium
- Parent: -
- Labels: bug
- Created: 2026-12-16T01:16+0700; resolved: 2026-12-17T16:20+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-73
- Link: is duplicated by SCRUM-69

### Description

Found in SCRUM-73 (run-ticket open items). Pull request: https://github.com/nguyenkhietnhan/tcgdane/pull/57

**Environment:** GitHub Actions, `e2e-web` job, step "Repeat the seeded set browsing tests" (`playwright test regression/sets tickets/SCRUM-23 --repeat-each=3 --retries=0`). The main end-to-end step also runs this test alongside others, but none of the checked failures were there.

**Test:** `SCRUM-23 TC-004: the Sets page shows 24 sets per page with page controls` (`e2e/web/regression/sets/sets-list.spec.ts`). It seeds 26 sets dated 2000-01-01, reads page 1, goes to page 2 and checks that none repeats.

**Actual result:** a set on page 2 was already on page 1 (`expect(firstPage).not.toContain(text)` failed).

**Expected result:** page 1 and page 2 never share a set, every run.

**How often (checked 2026-12-17):** in the last 60 CI runs, counting attempts that passed on rerun, this test caused 10 of 12 failed attempts. The runs are linked in a comment.

**Cause:** other tests add sets in parallel. A set added between the two reads pushes a set from page 1 to page 2. An earlier version of this ticket suggested tied sort order; that is not the cause, because `list_sets` orders by release date, name, game and code.

**Current state:** https://github.com/nguyenkhietnhan/tcgdane/pull/67 (merged into `dev`) reads both pages again, for up to 20 seconds, when the check fails. This only makes the failure less likely. It can still fail on the slower local dev server.

**Suggested fix:** run TC-004 on its own, after the tests that add sets, in both CI test steps, and keep the check strict.

**Files:** `e2e/web/regression/sets/sets-list.spec.ts`, `.github/workflows/ci.yml`, `e2e/web/playwright.config.ts`

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - A failed test run means a real problem (Priority: P1)

The developer pushes work and reads the browser test result. The Sets pagination test (SCRUM-23 TC-004) never fails just because another test added a set between its two reads.

**Why this priority**: It is the cause of most failed CI attempts and hides real failures.

**Independent Test**: Run the whole browser test suite several times. TC-004 runs after the other tests and passes every time.

**Acceptance Scenarios**:

1. **Given** the whole suite is run, **When** TC-004 starts, **Then** every other test has finished and no other copy of TC-004 is running.
2. **Given** more than 24 sets exist, **When** page 1 and then page 2 of the Sets list are read once each, **Then** no set is on both pages.
3. **Given** another test failed, **When** the run continues, **Then** TC-004 is still run and its result is reported.
4. **Given** the repeat step that runs the set browsing tests three times each, **When** it runs, **Then** TC-004 is run at least once and never as two copies at the same time.
5. **Given** the regression run, **When** it finishes, **Then** TC-004's result is in the same single report as the other regression tests.

### Edge Cases

* A run limited to some test files still runs TC-004, on its own, after the selected tests.
* Without the settings needed to add test data, TC-004 is skipped, as today.
* A test added later that adds sets needs no change: TC-004 still runs after it.
* If page 2 really does repeat a set from page 1 (an app defect), TC-004 fails; it is not read again until it passes.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T14:27+0700

Seen again on SCRUM-27's pull request (https://github.com/nguyenkhietnhan/tcgdane/pull/67): TC-004 failed several CI runs in the repeat step. Likely cause: sets added by parallel tests move one of its sets from page 1 to page 2 between the two reads. PR 67 (merged into dev) now retries the two-page read as a whole, with the same no-overlap check. It passed CI and 3 local production-build runs, but can still fail under the slow dev server, where sets keep being added for longer than the 20 s retry. SCRUM-69 appears to be the same test. Owner to decide whether to close them or make the test deterministic.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T15:35+0700

**CI runs where TC-004 failed (checked 2026-12-17)**

All failed in the `e2e-web` job, step "Repeat the seeded set browsing tests". Each link opens the failed attempt.

| Failed attempt | Branch | Commit | Date (UTC) | Rerun |
| --- | --- | --- | --- | --- |
| [49349088363 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49349088363/attempts/1) | dev | 455678c | 2026-12-14 | passed |
| [49611200050 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49611200050/attempts/1) | tickets/SCRUM-73 | f2536eb | 2026-12-15 | passed |
| [49710986802 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49710986802/attempts/1) | tickets/SCRUM-76 | fe1e042 | 2026-12-16 | passed |
| [49724996526 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49724996526/attempts/1) | update-skill | bad641f | 2026-12-16 | not rerun |
| [49870436913 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49870436913/attempts/1) | tickets/SCRUM-80 | 58e697c | 2026-12-16 | passed |
| [49987351806 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49987351806/attempts/1) | tickets/SCRUM-26 | d2e925c | 2026-12-17 | passed |
| [49994421760 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49994421760/attempts/1) | tickets/SCRUM-27 | e0f40fe | 2026-12-17 | passed |
| [49995875174 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49995875174/attempts/1) | tickets/SCRUM-27 | 1f21f4b | 2026-12-17 | not rerun |
| [49997307763 #1](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49997307763/attempts/1) | tickets/SCRUM-27 | c6fafe6 | 2026-12-17 | failed again |
| [49997307763 #2](https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49997307763/attempts/2) | tickets/SCRUM-27 | c6fafe6 | 2026-12-17 |  |

All of these ran before the retry from PR 67 (commit e370672).

### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:14+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/69

SCRUM-23 TC-004 now runs on its own after every other test and reads each page once. Test cases: `planning/testcases/SCRUM-74_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:20+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/69, reviewed commit b80075617e08506a26ea092c07dd543da647f2ae. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T16:21+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/69. No automation test cases, Playwright skipped.

Open items (not made into tickets, because SCRUM-74 itself came from a run's open items):

1. One of five local full runs had three failures in the SCRUM-20 sign-in tests (TC-009, TC-011, TC-013): the page stayed on `/sign-in` after submitting. Cause unknown.
2. TC-004 is counted in filtered runs, so the test count check in the `implement-playwright-tests` skill (step 6.3) is off by one.
3. The CI repeat step now runs TC-004 once, not three times.



---

## SCRUM-75: Regression 0.2.16 Testing

- Type: Task; status: Done; priority: High
- Parent: -
- Labels: -
- Created: 2026-12-16T09:08+0700; resolved: 2026-12-16T09:16+0700
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Attachment: regression-0.2.16-report.zip (application/zip, 240735 bytes, id 10000)

### Description

**Goal**

Run the full Playwright regression suite in `e2e/web/regression` for build `v0.2.16` and release it to `main`.

**Scope**

The regression suite on the branch `regression-0.2.16` (created from `dev`), run by the `Regression` GitHub Actions workflow. Any failure is filed as a Bug and fixed before release.

**Definition of done**

* Suite is green, or has only flaky tests
* `regression-0.2.16` is merged into `main`
* The test report is linked on this ticket
* `main` is merged back into `dev`

**Dependencies**

None

### Comment, Nhan NGUYEN Khiet, 2026-12-16T09:16+0700

✅ Regression 0.2.16: PASSED

Passed: 44   Flaky: 0   Failed: 0   Skipped: 0   Commit: 22f958be13aec72bc588e35d8f38eb23b61bf080

Report (Playwright HTML, GitHub Actions artifact): https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49698884165/artifacts/16954870343 (needs a GitHub login with access to the repository; also attached to this ticket as regression-0.2.16-report.zip)

Run: https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49698884165

Merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/59   Release: v0.2.16

Flaky tests: none.   Bugs found and fixed: none.

---

## SCRUM-76: [Release] Let /run-regression-test release to main as a minor or major version

- Type: Task; status: Done; priority: Medium
- Parent: -
- Labels: -
- Created: 2026-12-16T10:25+0700; resolved: 2026-12-16T11:48+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":5,"name":"S1","state":"closed","boardId":1,"goal":"A visitor can sign up, sign in, and search and browse the whole Pokémon catalog.","startDate":"2026-12-11T17:00Z","endDate":"2026-12-18T17:00Z","completeDate":"2026-12-16T05:02Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-77
- Link: relates to SCRUM-78

### Description

**Goal**

When a sprint-end regression passes and its PR is merged into main, the release tag is the next minor (for example `v0.3.0`) instead of the next patch (`v0.2.16`). Today `release.yml` always tags the next patch on a push to main, so a sprint-end bump needs a second tag and a manual workflow run.

**Scope**

* `run-regression-test`: add a bump argument (for example `/run-regression-test latest minor`; default patch). Before merging into main, ask the user to confirm the bump. Merge with a subject ending in `[bump:minor]` or `[bump:major]`.
* `release.yml`: on a push to main, read the head commit message and pass the marker's bump to `next-version.ts` (patch when there is no marker).
* `apps/web/src/lib/release/next-tag.ts`: put the marker parsing in a small function, with Vitest tests in `apps/web/tests/release/`.
* `run-regression-test` step 5.5: check the resulting tag (for example `v0.3.0`) instead of `v<V>`. The Regression ticket comment says "build 0.2.16-dev.N released as v0.3.0".
* Root `CLAUDE.md`, "Build versions" (sprint-end bump): describe the new flow.

**Definition of done**

* Default (no marker) behaviour is unchanged: the next patch.
* A `[bump:minor]` marker gives vX.(Y+1).0 and `[bump:major]` gives v(X+1).0.0.
* A re-run on a commit that already has its tag creates no second tag.
* After a sprint-end regression, main has one new tag (for example `v0.3.0`) and no `v0.2.16`. Dev builds then follow as `v0.3.1-dev.N`.
* lint, typecheck and tests pass.

**Dependencies**

SCRUM-67 (build versions, done).

**Priority**

Medium - the manual workflow run does the same job today, so this is not blocking.

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - A marked merge releases the next minor or major (Priority: P1)

The owner releases a sprint: the merge into `main` says in its subject that it is a minor or major release, and the release gets that version at once, with no second run by hand and no extra patch tag.

**Why this priority**: This is the change that removes the double tag. Without it nothing else in the ticket has an effect.

**Independent Test**: Give the version calculation a commit subject and a list of existing tags and check the tag it chooses.

**Acceptance Scenarios**:

1. **Given** the highest stable tag is `v0.2.16`, **When** a commit whose subject ends in `[bump:minor]` is pushed to `main`, **Then** the release is `v0.3.0` and no `v0.2.17` is created.
2. **Given** the highest stable tag is `v0.2.16`, **When** a commit whose subject ends in `[bump:major]` is pushed to `main`, **Then** the release is `v1.0.0`.
3. **Given** the highest stable tag is `v0.2.16`, **When** a commit with no marker is pushed to `main`, **Then** the release is `v0.2.17`, as today.
4. **Given** `v0.3.0` was just released, **When** a change reaches `dev`, **Then** the build is `v0.3.1-dev.1`.
5. **Given** a commit on `main` already has its stable tag, **When** the release is re-run for it, **Then** no second tag is created.

---

### User Story 2 - The regression run releases with the chosen bump (Priority: P2)

The owner starts the sprint-end regression with a bump, is asked to confirm it before anything reaches `main`, and reads the released version on the Regression ticket.

**Why this priority**: It puts the marker on the merge for the owner, so it is never typed by hand. It needs User Story 1.

**Independent Test**: Read the regression skill's instructions and follow them for each bump: argument, confirmation, merge subject, expected tag, ticket comment.

**Acceptance Scenarios**:

1. **Given** the owner runs `/run-regression-test latest minor` and the suite is green, **When** the run is about to merge into `main`, **Then** it states the bump and the expected version and waits for the owner's confirmation.
2. **Given** the owner confirms a minor or major bump, **When** the run merges into `main`, **Then** the merge subject ends in `[bump:minor]` or `[bump:major]`.
3. **Given** the owner starts the run with no bump argument, **When** it reaches the merge, **Then** it asks to confirm a patch release and merges with no marker.
4. **Given** the owner declines, **When** the run is at the confirmation, **Then** nothing is merged, the Regression ticket gets a comment with what is needed, stays not Done, and the run stops.
5. **Given** a minor release of build `0.2.17-dev.N` with `v0.2.16` as the highest stable tag, **When** the run reports, **Then** it checks for `v0.3.0` (not `v0.2.17`) and the ticket comment says that build `0.2.17-dev.N` was released as `v0.3.0`.

---

### User Story 3 - The new flow is documented (Priority: P3)

Someone reading the project guide learns how a sprint-end bump is now released.

**Why this priority**: The behaviour works without it, but the guide would describe the old two-step flow.

**Independent Test**: Read "Build versions" in the project guide.

**Acceptance Scenarios**:

1. **Given** the change is merged, **When** someone reads "Build versions", **Then** it describes the marker, the bump argument and the confirmation, and that running the release by hand still works.

### Edge Cases

* A marker in the message body, or in the middle of the subject, does not bump: the release is a patch.
* Any other value, such as `[bump:patch]`, `[bump:huge]` or `[BUMP:MINOR]`, gives a patch.
* Spaces after the marker at the end of the subject are ignored.
* A release run by hand keeps using the bump the owner picks there, whatever the commit subject says.
* A push to `dev` ignores the marker, including when `dev` is brought up to the marked commit of `main`.
* A resumed regression run uses the bump it started with, and the expected tag it saved before the merge.
* If the released tag differs from the expected one, or does not appear, the run says so and creates, moves or deletes no tag.
* An unknown bump argument stops the regression run before it does anything.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:33+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/60

The merge into `main` can now release a minor or major version through a marker set by `/run-regression-test`, after a confirmation. Test cases: `planning/testcases/SCRUM-76_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:42+0700

Code review round 1: 3 issues to fix in `/run-regression-test` (https://github.com/nguyenkhietnhan/tcgdane/pull/60).

1. The merge after the confirmation does not recheck the branch head or the tags.
2. A bump typed as `Minor` is not lowercased.
3. The release line can name a build that lacks the bug fixes made during the run.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:43+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/60

Round 1 findings are fixed: the merge now rechecks the tag and the branch head.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:49+0700

Code review round 2: 4 issues to fix in `/run-regression-test` (https://github.com/nguyenkhietnhan/tcgdane/pull/60).

1. A lone `minor` is read as the version.
2. A build released as a minor or major is not detected as released.
3. Without the question tool, a confirmation cannot be given by running the command again.
4. The bump in the ticket and PR text can go stale, and the release run should finish before `main` is merged back into `dev`.



### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:49+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/60

Round 2 findings in the regression skill are fixed.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:51+0700

Code review round 3: 1 issue in `/run-regression-test` (a cancelled or failed release run was only reported). Fixed and pushed: https://github.com/nguyenkhietnhan/tcgdane/pull/60

### Comment, Nhan NGUYEN Khiet, 2026-12-16T10:55+0700

**The automated run stopped at code review; the pull request is not merged.** https://github.com/nguyenkhietnhan/tcgdane/pull/60 (commit `7513c22`, all checks green).

The fourth review found 2 issues in `/run-regression-test`, after all 3 fix rounds were used:

1. Release check: a wrong tag on the merge commit is both "stop" and "report and go on".
2. Release check: a pushed tag with no GitHub Release is still reported as success.

Two minor points are in the PR review. The TypeScript and `release.yml` changes have no findings.

Needed: run `/run-ticket SCRUM-76` again, which resets the review counter and continues with these fixes.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T11:43+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/60

Round 4 findings in the regression skill are fixed (one outcome for each release check result). Test cases: `planning/testcases/SCRUM-76_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T11:48+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/60, reviewed commit d7887836961c57c7c4ec999139ca9c5f6b89f5cb.

No manual steps are needed before the merge. The live result on `main` is first seen at the next sprint-end regression.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T11:49+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/60. No automation test cases, Playwright skipped.

### Comment, Nhan NGUYEN Khiet, 2026-12-16T11:49+0700

Tickets for the open items: SCRUM-77 (a release re-run does not redeploy) and SCRUM-78 (a waiting `main` release can be cancelled). Both are linked as Relates.

---

## SCRUM-77: [Release] Re-running a failed release does not redeploy, so the footer can keep the commit SHA

- Type: Bug; status: Backlog; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-16T11:49+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-76

### Description

**Environment**

GitHub Actions `Release` workflow (`.github/workflows/release.yml`), with the Vercel build of the same commit. Found by code review; not reproduced on a live run.

**Steps to reproduce**

1. A release run creates and pushes the tag, then fails in a later step (for example `gh release create`).
2. The run is run again (`/run-regression-test` now does this by itself).

**Actual result**

The re-run finds the existing tag (`created=false`), so the step "Redeploy if the build started before the tag" is skipped. A Vercel build that started before the tag keeps the 7-character commit SHA in the footer and in the Sentry release.

**Expected result**

The deploy hook is also called on a re-run of a tagged commit when the build had no tag.

**Suggested fix**

Also run the redeploy step on a re-run (for example when `github.run_attempt` is above 1).

**Severity and priority**

Low: only the shown version is wrong, and the next build corrects it. The behaviour existed before PR 60.

Found in SCRUM-76 (run-ticket open items): https://github.com/nguyenkhietnhan/tcgdane/pull/60

---

## SCRUM-78: [Release] A waiting main release can be cancelled by a newer push, leaving main untagged

- Type: Bug; status: Backlog; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-16T11:49+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-76

### Description

**Environment**

GitHub Actions `Release` workflow (`.github/workflows/release.yml`). Found by code review; not reproduced on a live run.

**Preconditions**

The concurrency group `release` (`cancel-in-progress: false`) is shared by `main` and `dev`. GitHub keeps only one pending run in a group.

**Steps to reproduce**

1. A release run is in progress.
2. A push to `main` queues its release run.
3. Another push (for example to `dev`) queues before it starts.

**Actual result**

The waiting `main` run is cancelled: `main` is merged but has no tag and no GitHub Release. The next push to `main` without a marker releases a patch, so a minor or major marker is lost. `/run-regression-test` re-runs or reports its own release, but any other merge into `main` is not checked.

**Expected result**

Every push to `main` gets its release run.

**Suggested fix**

Use a separate concurrency group per branch, after checking that the numbering stays safe (both branches read the highest stable tag).

**Severity and priority**

Low: it needs several pushes close together, and a re-run recovers it. The behaviour existed before PR 60.

Found in SCRUM-76 (run-ticket open items): https://github.com/nguyenkhietnhan/tcgdane/pull/60

---

## SCRUM-79: Regression 0.2.17 Testing

- Type: Task; status: Done; priority: High
- Parent: -
- Labels: -
- Created: 2026-12-16T11:54+0700; resolved: 2026-12-16T12:11+0700
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Attachment: playwright-report-0.2.17.zip (application/zip, 239475 bytes, id 10001)

### Description

**Goal:** Run the full Playwright regression suite in `e2e/web/regression` for build `v0.2.17` (`v0.2.17-dev.2`, `95a180c`) and release it to `main` as a minor release.

**Scope:** Regression run in CI, fixing any failures it finds, merging `regression-0.2.17` into `main`, and merging `main` back into `dev`.

**Definition of done:**

* Suite green, or only flaky tests
* Merged into `main`
* Test report linked on this ticket
* `main` merged back into `dev`

**Dependencies:** None

**Priority:** High - needed to release the current build

### Comment, Nhan NGUYEN Khiet, 2026-12-16T12:11+0700

✅ Regression 0.2.17: PASSED

Passed: 44   Flaky: 0   Failed: 0   Skipped: 0   Commit: 95a180c

Report (Playwright HTML, GitHub Actions artifact): https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49722020469/artifacts/16964208518

Run: https://github.com/nguyenkhietnhan/tcgdane/actions/runs/49722020469

Merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/61   Release: build 0.2.17-dev.2 released as v0.3.0 (https://github.com/nguyenkhietnhan/tcgdane/releases/tag/v0.3.0)

Flaky tests: none.   Bugs found and fixed: none.

The zipped HTML report is also attached to this ticket.

---

## SCRUM-80: [Catalog import] A finish can take the product ID of a shadowless or stamped printing

- Type: Bug; status: Done; priority: Medium
- Parent: -
- Labels: bug
- Created: 2026-12-17T00:32+0700; resolved: 2026-12-17T01:53+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-25

### Description

Found in SCRUM-25 (run-ticket open items)    
Pull request where it was found: https://github.com/nguyenkhietnhan/tcgdane/pull/63

**Environment:** code on `dev` after PR 63; affects imported catalog data.

**What happens today:** in `apps/web/src/lib/catalog/map.ts`, `productIdFromDetails` is used when `pricing.tcgplayer` has no product ID for a finish. It takes the first `variants_detailed` entry of the same type and ignores `subtype` and `stamp`.

**Problem:** a Holofoil or Normal variant of an old set could store the shadowless or a stamped printing's TCGplayer product ID. The daily price job would then save that printing's price, which is wrong.

**Not confirmed:** that live TCGdex data lists entries in an order that triggers this. The base1-4 fixture lists the unlimited entry first, and one local Base Set import on 2026-12-17 mapped Holofoil to the unlimited product.

**Expected result:** a Holofoil or Normal variant gets only the unstamped, unlimited printing's product ID, or none when it is ambiguous.

**Suggested fix:** prefer the unstamped, unlimited entry, take none when ambiguous, and check imported old-set product IDs before the first real price run.

**Severity and priority:** Medium - a possible wrong price on old sets; no price is shown to users yet.

## User Scenarios & Testing (from spec.md after clarify)

The "user" who benefits is a collector, who must not see another printing's price. The person who runs the import is the owner.

A **plain printing** is the unstamped, unlimited, standard-size printing of a card. A shadowless, stamped, jumbo or otherwise marked printing is **another printing**, sold as a different product.

### User Story 1 - A finish is matched to the plain printing or to nothing (Priority: P1)

When the catalog is imported, each Normal, Holofoil and Reverse Holofoil variant gets the TCGplayer product ID of the plain printing. When the source does not say clearly which product that is, the variant gets no ID, so it gets no price rather than a wrong one.

**Why this priority**: A wrong ID shows a collector the price of a different product.

**Independent Test**: Import cards from a stand-in catalog source and read the stored product IDs.

**Acceptance Scenarios**:

1. **Given** a card whose source lists a finish as a stamped printing first and the plain printing second, **When** it is imported, **Then** the variant gets the plain printing's product ID.
2. **Given** a card whose only entries for a finish are other printings and whose source prices name no product for that finish, **When** it is imported, **Then** the variant gets no product ID.
3. **Given** a finish with two plain entries that name different products and no source price for it, **When** it is imported, **Then** the variant gets no product ID.
4. **Given** an old set whose source prices name the finish "unlimited" or "unlimited holofoil", **When** the card is imported, **Then** the Normal or Holofoil variant gets that product ID, even if a stamped entry names the same product.
5. **Given** a 1st Edition or W Promo variant, **When** it is imported, **Then** its product ID is chosen as before this change.

### User Story 2 - A wrong ID already stored is removed by importing again (Priority: P2)

The owner imports the loaded sets again and the variants that were given another printing's product ID lose it, so the daily price job no longer prices them.

**Why this priority**: Sets may already be loaded with wrong IDs, and they must be corrected before the first real price run.

**Independent Test**: Store a variant with another printing's product ID, import its card again and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant stored with another printing's product ID and a source that now yields no ID for it, **When** its card is imported again, **Then** the stored ID is removed.
2. **Given** a variant stored with another printing's product ID and a source that names the right one, **When** its card is imported again, **Then** the right ID replaces it.
3. **Given** a variant stored with a product ID that is not another printing's, and a source that yields no ID for it, **When** its card is imported again, **Then** the stored ID is kept.
4. **Given** the card was imported after this change, **When** it is imported again with the same source data, **Then** nothing changes.

### Edge Cases

* A foil pattern does not make an entry another printing (some sets use `cosmos` for the ordinary Holofoil), except the Poké Ball and Master Ball patterns, which are other printings.
* A finish with no entry of its own that names a product takes a product ID only when the plain entries of the card agree on exactly one, as before.
* A finish whose own entries are all other printings never borrows another finish's ID.
* A product ID that is also named by a plain entry of the finish, or chosen for the variant, is never removed as another printing's.
* A card with no detailed entries is mapped as before.
* Prices already saved under a wrong ID are not removed.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:04+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/64  
The import now takes product IDs only from the plain printing and clears a stored ID of another printing. Test cases: `planning/testcases/SCRUM-80_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:10+0700

Code review round 1: 1 issue to fix on https://github.com/nguyenkhietnhan/tcgdane/pull/64

* A correct old-set ID that a 1st-Edition-stamped entry also carries could be cleared by a later import with no price data.



### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:20+0700

Pull request ready for code review again: https://github.com/nguyenkhietnhan/tcgdane/pull/64  
The review finding is fixed. One change to the edge cases in the description: not only Poké Ball and Master Ball but also the Dusk, Friend, Love and Quick Ball, energy and Team Rocket pattern foils are other printings (seen as separate products in me02.5).

### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:25+0700

The automated run is paused: the machine ran low on memory while waiting for the rerun of the `e2e-web` check on https://github.com/nguyenkhietnhan/tcgdane/pull/64 (commit 58e697c).

The other checks passed and the second code review found no blocker. Not merged yet. To continue: `/run-ticket SCRUM-80`.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:53+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/64, reviewed commit 58e697c.

Manual steps still to do (owner, before `dev` is merged into `main`): apply `supabase/migrations/20261216175706_clear_other_printing_ids.sql` to the hosted database, import every loaded set again, and check that ex1 cards 5, 13 (Normal), 93 and 94 (Holofoil) have no TCGplayer product ID.

### Comment, Nhan NGUYEN Khiet, 2026-12-17T01:53+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/64 (merge commit 8f5e619). No automation test cases, Playwright skipped.

This ticket stays **In Testing**, as agreed on 2026-12-17, until the hosted catalog is corrected. Before `dev` is merged into `main` (and before the first real price run):

1. Apply `supabase/migrations/20261216175706_clear_other_printing_ids.sql` to the hosted database.
2. Import every loaded set again (`npm run import:catalog`).
3. Check that ex1 cards 5, 13 (Normal), 93 and 94 (Holofoil) have no TCGplayer product ID.

Then move the ticket to Done.

Open item, not ticketed: a finish the source stops listing keeps its stored product ID, because the import never visits that variant.

---

## SCRUM-81: Decide and add the TCGdex price fallback named in D18

- Type: Task; status: Backlog; priority: Low
- Parent: -
- Labels: -
- Created: 2026-12-17T00:32+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-25

### Description

Found in SCRUM-25 (run-ticket open items)  
Pull request where it was found: https://github.com/nguyenkhietnhan/tcgdane/pull/63

**Goal:** settle the TCGdex price fallback. PRD D18 and constitution principle IV name TCGdex as the price fallback, but SCRUM-25 built only the TCGCSV adapter (the sprint plan asks for one implementation), and no story in the plan covers the fallback.

**Today:** if TCGCSV stops working, the job fails and prices stay at their last value. There is no second source.

**Scope:** the owner decides whether a fallback is needed. If yes, add a second `PriceSource` (`apps/web/src/lib/prices/source.ts`); TCGdex serves prices one card per request, so it does not map onto price groups without changes. If no, record that in the PRD Decisions table and the constitution.

**Definition of done:**

* The decision is recorded.
* If a fallback is chosen, it runs through the adapter and stores its own `source`.

**Dependencies:** SCRUM-25.

**Priority:** Low - TCGCSV works today.

---

## SCRUM-82: [Catalog import] Re-import can clear a correct product ID when pricing data is missing

- Type: Bug; status: Done; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-17T13:02+0700; resolved: 2026-12-18T11:58+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-26

### Description

**Found in SCRUM-26 (run-ticket open items)**

**Environment:** `dev`, `apps/web/src/lib/catalog/map.ts` (around lines 150-162). Found by code review of https://github.com/nguyenkhietnhan/tcgdane/pull/66, reading the code; not reproduced by a test.

**Preconditions:** a stored TCGplayer product ID that came from `pricing.tcgplayer`, where only stamped or shadowless `variants_detailed` entries also name it.

**Steps to reproduce:**

1. Import the card while TCGdex returns the pricing data: the ID is stored.
2. Import it again while TCGdex returns no pricing for it.

**Actual result:** the ID is listed in `rejectedProductIds`, `import_catalog_card` removes it, and the variant stops getting prices.

**Expected result:** the ID is kept. SCRUM-80 spec FR-006: any other stored ID must still be kept when the run finds none.

**Suggested fix:** do not reject an ID when the run has no pricing data for the finish, or record that the ID came from the price keys.

**Severity and priority:** Low - narrow edge case that needs conflicting and temporarily missing source data.

## User Scenarios & Testing (from spec.md after clarify)

The "user" who benefits is a collector, whose card keeps getting prices. The person who runs the import is the owner.

A **price-named product ID** is a TCGplayer product ID that the catalog source names in its price data for that finish. **Another printing's ID** is one that only the source's shadowless, stamped or otherwise marked entries carry (SCRUM-80).

### User Story 1 - A price-named ID survives a run without prices (Priority: P1)

A card is imported while the source publishes its prices, and the variant gets the price-named ID. A later import runs while the source has no price for that finish. The variant keeps its ID, so the daily price job goes on pricing it.

**Why this priority**: Today the ID is removed and the variant stops getting prices.

**Independent Test**: Import a stand-in card with prices, import it again without them, and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant that took its ID from the source's prices, where only stamped or shadowless entries also name that ID, **When** its card is imported again and the source has no price data at all, **Then** the ID is kept.
2. **Given** the same variant, **When** its card is imported again and the source has prices for other finishes but not this one, **Then** the ID is kept.
3. **Given** the same variant, **When** its card is imported again with the same source data as the first time, **Then** nothing changes.
4. **Given** a variant stored before this change with an ID that the source's prices name, **When** its card is imported once with those prices and once without, **Then** the ID is kept.

### User Story 2 - Wrong IDs are still removed and corrected (Priority: P2)

The SCRUM-80 clearing of another printing's ID goes on working, and a newer correct ID still replaces an old one.

**Why this priority**: A wrong price is worse than none; this must not regress.

**Independent Test**: Store another printing's ID that the prices never named, import the card again and read the variant.

**Acceptance Scenarios**:

1. **Given** a variant stored with another printing's ID that the source's prices never named for it, **When** its card is imported again and the source yields no ID for the finish, **Then** the ID is removed.
2. **Given** a variant with a price-named ID, **When** the source's prices later name a different ID, **Then** the new ID replaces it.
3. **Given** a variant with a price-named ID, **When** the source later has no price for the finish and its plain entries name a different ID, **Then** that ID replaces it and counts as not price-named.
4. **Given** the variant of scenario 3, **When** a later run finds no ID and the new ID is another printing's by then, **Then** it is removed.

### Edge Cases

* A variant that takes the same ID from a plain entry after it was price-named stays price-named.
* A variant with no stored ID gets nothing kept.
* A wrong ID that the source itself published in its prices is kept when that price disappears; a corrected price still replaces it.
* Rows stored before this change count as not price-named until an import sees their ID in the prices.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T11:52+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/74 — the catalog now records that a product ID was named by the price data and never clears it. Test cases: planning/testcases/SCRUM-82_TestCases.md

### Comment, Nhan NGUYEN Khiet, 2026-12-18T11:58+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/74, reviewed commit ae9d10e.

Manual steps still to do (owner, before `dev` is merged into `main`): apply the new migration to the hosted database, then import every loaded set again. Compare product IDs before and after: rows are unmarked until that import.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T11:58+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/74. No automation test cases, Playwright skipped.

Not done yet (owner, before `dev` goes to `main`): apply the migration `keep_price_key_product_id` to the hosted database, then import every loaded set again.

Open items not ticketed (this ticket was itself made from run-ticket open items): existing rows start unmarked until that import; a product ID edited by hand keeps its old mark.

---

## SCRUM-83: [Prices] Decide what happens to saved prices when a wrong product ID is cleared

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-17T13:02+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-26

### Description

**Found in SCRUM-26 (run-ticket open items)**

**Current behaviour:** when the importer clears a wrong TCGplayer product ID (migration `20261216175706_clear_other_printing_ids.sql`), the variant keeps its `price_point` and `price_check` rows, which came from another printing. This was accepted in the SCRUM-80 spec.

**Problem:** since SCRUM-26 (https://github.com/nguyenkhietnhan/tcgdane/pull/66) the card page shows "Last updated <date>", later with "Stale", for such a variant, and the P-04 price chart would plot the other printing's prices.

**Proposed improvement:** the owner decides before P-04 whether to delete those rows when the ID is rejected, or keep them.

**Benefit:** collectors do not see another printing's price history.

**Acceptance criteria:**

* The decision is recorded before P-04 shows prices.

**Files:** the migration above, `apps/web/src/lib/browse/card.ts`.

**Priority:** Low - only variants whose ID was wrong are affected; no amounts are shown yet.

---

## SCRUM-84: [Prices] Reject implausible exchange rates before they are stored

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-17T14:28+0700; resolved: 2026-12-18T18:39+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-27

### Description

Found in SCRUM-27 (run-ticket open items)

**Current behaviour:** the daily rate job accepts any positive number from the source as the USD to VND rate, and never changes a stored rate.

**Problem:** one wrong value from the source (for example 1 or 2.6 VND per USD) would be kept for good and make every later conversion for that date wrong, until someone edits the database by hand.

**Proposed improvement:** reject a value outside a plausible range, so the mirror host is tried or the run fails. The range is for the owner to choose.

**Benefit:** collectors do not see wrong VND values.

**Acceptance criteria:**

* Suggested: a rate outside the chosen range is not stored and the run is reported as failed.

**Files:** `apps/web/src/lib/fx/currency-api.ts`, `apps/web/src/lib/fx/ingest.ts`

**Priority:** Low - the source has not been seen to return such a value.

Pull request: https://github.com/nguyenkhietnhan/tcgdane/pull/67

## User Scenarios & Testing (from spec.md after clarify)

The daily job saves how many Vietnamese dong one US dollar is worth. A stored rate is never changed, so one wrong value stays for good. Collectors must not see VND values built on a wrong rate.

### User Story 1 - A wrong rate is never stored (Priority: P1)

The daily job accepts a rate only from 20,000 to 35,000 VND per US dollar, both included. A value outside that range is treated as unusable.

**Why this priority**: A wrong stored rate makes every later conversion for that date wrong until someone edits the data by hand.

**Independent Test**: Run the job against a source that answers 2.6 for one day and normal values for the others.

**Acceptance Scenarios**:

1. **Given** the source gives a rate inside the range, **When** the job runs, **Then** it is stored as before.
2. **Given** the source gives exactly 20,000 or exactly 35,000, **When** the job runs, **Then** it is stored.
3. **Given** every host gives a rate outside the range for a day (such as 1, 2.6, 19,999.99 or 35,000.01), **When** the job runs, **Then** nothing is stored for that day, the other days are stored and the run is reported as failed.

### User Story 2 - The second host is tried (Priority: P2)

When the first host gives a rate outside the range, the job asks the mirror host.

**Why this priority**: A fault on one host alone should not stop the day's rate from being saved.

**Independent Test**: Run the job with a first host that answers 1 and a mirror that answers a normal value.

**Acceptance Scenarios**:

1. **Given** the first host gives a rate outside the range and the mirror gives one inside, **When** the job runs, **Then** the mirror's rate is stored and the day is not a failure.
2. **Given** one host gives a rate outside the range and the other has no file for the day, **When** the job runs, **Then** the day is recorded as failed, not as skipped, and nothing is stored for it.

### User Story 3 - The owner can tell why a run failed (Priority: P3)

The failure of a rejected day names the date and the rejected value.

**Why this priority**: The owner needs to tell a refused value from a source that is down.

**Independent Test**: Run the job with both hosts answering 2.6 and read the reported failure.

**Acceptance Scenarios**:

1. **Given** both hosts give a rate outside the range, **When** the run is reported, **Then** the failure names the date and the rejected value.

### Edge Cases

* A day that stays wrong at the source is asked again and fails on every run until the source is fixed.
* Five failed days in a row stop the run (existing rule); newer days are handled first, so they are already saved.
* If the first host's value is rejected and the mirror then fails for another reason, the reported reason is the mirror's and need not show the rejected value.
* Rates already stored are not checked or changed.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T18:35+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/75

The daily rate job now accepts only 20,000 to 35,000 VND per USD. Test cases: `planning/testcases/SCRUM-84_TestCases.md`

### Comment, Nhan NGUYEN Khiet, 2026-12-18T18:39+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/75, reviewed commit 17bc21252d4b16bc97f748076a3830b6ddfbd0ad. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T18:40+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/75. No automation test cases, Playwright skipped.

Open item, not ticketed (this ticket came from run-ticket open items, so no follow-up tickets are created): a wrong rate inside 20,000 to 35,000 VND per USD is still accepted. A check against the previous day's rate would catch it.

---

## SCRUM-85: [Portfolio] Dev server logs a Date.now() prerender error on /portfolio

- Type: Bug; status: Done; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-17T14:28+0700; resolved: 2026-12-18T19:11+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-27

### Description

Found in SCRUM-27 (run-ticket open items)

**Environment:** local dev server (`npm run dev`) with a local Supabase, during Playwright runs that sign in.

**Steps to reproduce:** sign in, which opens `/portfolio`. (Seen in the server log of the test runs; not reproduced by hand.)

**Actual result:**

```
Error: Route "/portfolio": Next.js encountered the unstable value `Date.now()` while prerendering.
at PortfolioPage (src\app\portfolio\page.tsx:28:9)
```

**Expected result:** no error.

**Notes:** no test fails. SCRUM-27 did not change this page, and it was not checked whether the error appears without that change. Likely cause (not verified): the page reads the user without `await connection()`. SCRUM-49 fixed a similar error on the home page.

**Priority:** Low - a log error with no visible effect seen.

Pull request: https://github.com/nguyenkhietnhan/tcgdane/pull/67

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - The portfolio page opens without a server error (Priority: P1)

A collector signs in and lands on the portfolio page. The page shows as before and the server log records no "unstable value Date.now() while prerendering" error for it.

**Why this priority**: This is the reported bug. It is noise in the server log and could hide real problems.

**Independent Test**: Run the app, sign in, open the portfolio page and read the server log.

**Acceptance Scenarios**:

1. **Given** a signed-in collector, **When** `/portfolio` opens after sign-in, **Then** their portfolios are shown and the server log has no `Date.now()` prerender error for `/portfolio`.
2. **Given** a signed-out visitor, **When** they open `/portfolio`, **Then** the sign-in prompt is shown and no such error is logged.
3. **Given** the authentication service fails, **When** a visitor with a session opens `/portfolio`, **Then** the error state is shown, not the sign-in prompt.
4. **Given** a signed-in collector, **When** the list of portfolios cannot be read, **Then** the error state with a retry is shown, not an empty list.

### Edge Cases

* The app has no authentication configuration or cannot reach the service while reading the session: the sign-in prompt is shown, as now.
* The reset-password page also reads the signed-in user. If it logs the same error, it is fixed the same way in this ticket; if not, it is left unchanged.
* The holding back of the session read until a real request must not be swallowed by the page's own handling of authentication failures.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T19:06+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/76

`/portfolio` and `/reset-password` now wait for a real request before reading the session, which removes the `Date.now()` prerender error. Test cases: `planning/testcases/SCRUM-85_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T19:11+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/76, reviewed commit 8967f271fa17abc64de5038e5b6d143af6fde7ee. No manual steps.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T19:16+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/76. Playwright tests reviewed and passing.

Open item, not ticketed (this ticket was itself made from open items): SCRUM-29 TC-007 (`e2e/web/regression/search/search-row-currency.alone.spec.ts`) failed once in a local combined run against a dev server ("element(s) not found"). It passed when rerun alone and in CI. Cause not investigated.

---

## SCRUM-86: [Card page] Price chart should not show days the price job missed as unchanged

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-17T17:21+0700; resolved: 2026-12-18T19:59+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-28

### Description

**Current behaviour:** Only the latest data date a source gave a price for a variant is kept (`price_check.last_checked_on`), and `price_point` rows are added only when the price changes. A day on which the daily price job did not run looks the same as an unchanged price, and the price history chart on the card page draws a level line over it.

**Problem or opportunity:** The chart can show a price for days nobody checked.

**Proposed improvement:** Decide whether to record which days the job ran (or the gaps per source), and have the chart show a gap or a note. This needs an owner decision and a schema change.

**Benefit:** Collectors can trust that the chart shows only checked prices.

**Acceptance criteria:**

* Suggested: the owner has decided whether missed days are shown, and if so, the chart does not draw them as checked prices.

**Priority:** Low - a known limit of the saved data, visible only after a missed run.

**References:** `apps/web/src/lib/browse/history.ts`, `apps/web/src/components/browse/PriceChart.tsx`, `supabase/migrations` (`price_check`, `ingest_prices`). PR: https://github.com/nguyenkhietnhan/tcgdane/pull/70

Found in SCRUM-28 (run-ticket open items)

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - Missed days are a break in the line (Priority: P1)

A collector reading the price chart on a card page sees a break in the line on days when nobody checked the price, so a level line only ever means "checked and unchanged".

**Why this priority**: This is the whole point of the ticket.

**Independent Test**: Give a variant a price history with known checked and unchecked days, open its card page and look at the chart and its text summary.

**Acceptance Scenarios**:

1. **Given** checked days are recorded for the variant's price source and some days in the range are not among them, **When** the chart is shown, **Then** the line breaks over those days.
2. **Given** the same chart, **When** the text summary is read, **Then** it says how many days in the range were not checked.
3. **Given** every day in the range was checked, **When** the chart is shown, **Then** the line is unbroken and the summary says nothing about unchecked days.
4. **Given** a single checked day between two unchecked stretches, **When** the chart is shown, **Then** that day still shows, as a dot.
5. **Given** the range's first day was not checked, **When** the summary is read, **Then** it starts at the first checked day.
6. **Given** days before the first recorded date of the source, **When** the chart is shown, **Then** they are drawn as before (no break), because whether they were checked is unknown.
7. **Given** a day with a saved price of the variant, or the variant's last checked date, **When** the chart is shown, **Then** that day counts as checked even if it was not recorded.

### User Story 2 - A day is recorded only after a clean price run (Priority: P1)

The daily price job records a date as checked only when the whole run succeeded, so a partly failed run does not make unchecked prices look checked.

**Why this priority**: Without a truthful record the chart cannot be truthful.

**Independent Test**: Run the price job against a fake source with and without failures and check which dates are recorded.

**Acceptance Scenarios**:

1. **Given** a run in which every price group loaded, the data date did not change, every batch was written and at least one variant was priced, **When** it ends, **Then** the source's data date is recorded once.
2. **Given** a run with any failure (a group not loaded, the fetch time running out, a changed data date, a batch not written, nothing priced), **When** it ends, **Then** no date is recorded.
3. **Given** a date already recorded, **When** the job runs again for it, **Then** nothing is duplicated and the run succeeds.
4. **Given** a clean run whose date cannot be recorded, **When** it ends, **Then** the saved prices stay and the run is reported as failed.

### Edge Cases

* The database does not have the change yet: the chart draws as it does today and the price job still saves prices without failing because of the missing record. Any other read error still shows the error page.
* No date is recorded for the source yet: the chart draws as it does today.
* A range ends on the variant's last checked date, so its last day is never a break; its first day can be.
* A range that does not reach back far enough still says "not enough history".
* A data date the source never published is not recorded, so it shows as not checked.
* A variant the source left out on a day the job ran cleanly still draws level (known limit).
* Price rows in search results do not change.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T19:53+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/77

A clean price run records its data date and the card page chart breaks over unrecorded days. Test cases: `planning/testcases/SCRUM-86_TestCases.md`.

Manual step after the merge: apply migration `20261218124317_price_run.sql` to the hosted database.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T19:59+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/77, reviewed commit 0ec82ad54c4d5148d04b7c7ee8e7add2442523ef.

Manual step still to do after the merge: apply migration `20261218124317_price_run.sql` to the hosted database.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T20:12+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/77. Playwright tests reviewed and passing.

Manual step left: apply migration `20261218124317_price_run.sql` to the hosted database. Recording on the live site starts once `dev` is also merged into `main`.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T20:12+0700

Open items (not ticketed, because this ticket was itself created from run-ticket open items):

1. After more than 1,000 recorded dates (years), a variant with a very old last check could draw missed days as level (`card.ts`).
2. While the migration is not applied, the price job skips recording without a log line (`store.ts`).
3. On the 1D range with the first day unchecked, the summary names the same date twice (`PriceChart.tsx`).
4. A variant the source leaves out on a day the job ran cleanly still draws level.
5. A price group that fails on every run would leave every day unrecorded.



---

## SCRUM-87: [Portfolio] Check the holding count and delete the portfolio in one step

- Type: Improvement; status: Done; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-18T01:44+0700; resolved: 2026-12-18T21:02+0700
- Other fields: {"Sprint":{"id":"customfield_10020","value":[{"id":6,"name":"S2","state":"closed","boardId":1,"goal":"Every card shows a daily-updated price in USD or VND with a history chart, and users can create portfolios.","startDate":"2026-12-16T13:37Z","endDate":"2026-12-22T11:00Z","completeDate":"2026-12-18T14:43Z"}]},"Story point estimate":{"id":"customfield_10016"}}
- Link: relates to SCRUM-30

### Description

Found in SCRUM-30 (run-ticket open items)

**Current behaviour**
Deleting a portfolio counts its holdings in one request and deletes it in a second (`apps/web/src/app/portfolio/actions.ts`, `deletePortfolio`).

**Problem or opportunity**
A holding saved between the two requests is removed by the database cascade although the collector never confirmed it. This goes against SC-003 in `specs/SCRUM-30-portfolio-crud/spec.md`. Today no UI creates holdings, so it needs a direct API call. It becomes reachable with H-02 (SCRUM-31).

**Proposed improvement**
One database function that locks the portfolio row, compares the holding count with the confirmed count and deletes.

**Benefit**
Collectors never lose a holding they did not agree to delete.

**Acceptance criteria**

* A portfolio is not deleted when it holds more holdings than the collector confirmed, including one added while the delete is running.
* The collector is asked again with the current count.

**Priority**
Low: a very narrow window.

**References**
https://github.com/nguyenkhietnhan/tcgdane/pull/72

## User Scenarios & Testing (from spec.md after clarify)

### User Story 1 - No holding is deleted without being confirmed (Priority: P1)

A collector deletes a portfolio. If it holds more holdings than they agreed to delete, including one saved while the delete is running, nothing is removed and they are asked again with the current count.

**Why this priority**: losing a holding the collector never agreed to delete cannot be undone. It breaks SC-003 of SCRUM-30.

**Independent Test**: Start a delete of an empty portfolio while a holding is being saved into it from a second connection; the portfolio and the holding stay and the collector is asked about 1 holding.

**Acceptance Scenarios**:

1. **Given** an empty portfolio shown on the page, **When** a holding is saved into it elsewhere and the collector then chooses "Delete", **Then** nothing is removed and the confirmation names 1 holding.
2. **Given** a confirmation for 1 holding, **When** a second holding is saved before the collector confirms, **Then** nothing is removed and the confirmation now names 2 holdings.
3. **Given** a holding is being saved (or moved in) while the delete runs, **When** that save completes first, **Then** the delete counts it and does not remove the portfolio unless the collector confirmed it.
4. **Given** the delete runs first, **When** a holding is saved into the same portfolio at that moment, **Then** that save is refused and no saved holding disappears.

### User Story 2 - Deleting works as before (Priority: P2)

Every other delete behaviour from SCRUM-30 is unchanged.

**Why this priority**: the fix must not take away or weaken an existing behaviour.

**Independent Test**: The SCRUM-30 delete checks pass without change.

**Acceptance Scenarios**:

1. **Given** an empty portfolio, **When** the collector chooses "Delete", **Then** it is removed without a confirmation.
2. **Given** a portfolio with holdings, **When** the collector confirms the count shown (or holds fewer by then), **Then** the portfolio and its holdings are removed.
3. **Given** the default portfolio, **When** a delete is attempted by a direct request, **Then** it is refused and the portfolio stays.
4. **Given** a portfolio already deleted elsewhere, or another collector's portfolio, **When** a delete is requested, **Then** "That portfolio no longer exists." is shown and nothing changes.
5. **Given** a signed-in collector with an unverified email, **When** they delete, **Then** they see "Your change was not saved. Please try again." and nothing changes.

### Edge Cases

* A negative, missing or non-whole confirmed count from a direct request counts as 0 confirmed, so it never deletes holdings.
* A signed-out caller is sent to sign in, as today.
* The new database change is not yet applied to a database: deleting still works the old way (count, then delete) rather than failing.
* The delete itself fails (service error): nothing is removed and the collector sees "Your change was not saved. Please try again."



### Comment, Nhan NGUYEN Khiet, 2026-12-18T20:50+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/78  
The holding count check and the portfolio delete are now one database function. Test cases: `planning/testcases/SCRUM-87_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T20:55+0700

Code review round 1: 2 issues to fix (https://github.com/nguyenkhietnhan/tcgdane/pull/78)

1. An unverified collector deleting their default portfolio gets "not saved" instead of the default message.
2. The concurrent-delete check could pass without the two sessions overlapping.



### Comment, Nhan NGUYEN Khiet, 2026-12-18T20:57+0700

Pull request ready for code review: https://github.com/nguyenkhietnhan/tcgdane/pull/78 (both round 1 findings fixed). Test cases: `planning/testcases/SCRUM-87_TestCases.md`.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T21:02+0700

Code review passed. Looks good to me. Pull request (not merged yet): https://github.com/nguyenkhietnhan/tcgdane/pull/78, reviewed commit d21d24de8248a58f9c981a1bd35ebc17794027c0. Manual step still to do after merge: apply the migration `20261218134633_delete_portfolio` to the hosted database.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T21:10+0700

Pull request merged into dev: https://github.com/nguyenkhietnhan/tcgdane/pull/78. Playwright tests reviewed and passing.  
Manual step: apply the migration `20261218134633_delete_portfolio` to the hosted database. Until then deleting works the old way, with the old narrow window.

### Comment, Nhan NGUYEN Khiet, 2026-12-18T21:10+0700

Open items (no new tickets: this ticket was itself made from run-ticket open items):

1. The delete confirmation can name a holding count that the list row does not show until the page is reloaded (older behaviour).
2. Once every database has `delete_portfolio`, the two-step fallback in `apps/web/src/app/portfolio/actions.ts` can be removed.
3. The direct table delete is still granted, so a direct API call can delete a portfolio without the count check. The fallback needs the grant.



---

## SCRUM-88: Regression 0.3.3 Testing

- Type: Task; status: Done; priority: High
- Parent: -
- Labels: -
- Created: 2026-12-18T21:15+0700; resolved: 2026-12-18T21:23+0700
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Attachment: regression-0.3.3-report.zip (application/zip, 282695 bytes, id 10002)

### Description

**Goal:** Run the full Playwright regression suite in `e2e/web/regression` for build `v0.3.3` and release it to `main` as a minor release.

**Scope:** The `Regression` workflow on branch `regression-0.3.3` (created from `dev`), bug fixes for any failing test, the pull request into `main`, and merging `main` back into `dev`.

**Definition of done:**

* The regression suite is green, or has only flaky tests
* The branch is merged into `main`
* The test report is linked on this ticket
* `main` is merged back into `dev`

**Dependencies:** None

**Priority:** High - needed to release the current build

### Comment, Nhan NGUYEN Khiet, 2026-12-18T21:23+0700

✅ Regression 0.3.3: PASSED

Passed: 91   Flaky: 0   Failed: 0   Skipped: 0   Commit: c8470c3a15dd6d0101cca1a1b32da08db5a572cc

Report (Playwright HTML, GitHub Actions artifact): https://github.com/nguyenkhietnhan/tcgdane/actions/runs/50313215233/artifacts/17234700467 (also attached to this ticket)

Run: https://github.com/nguyenkhietnhan/tcgdane/actions/runs/50313215233

Merged into main: https://github.com/nguyenkhietnhan/tcgdane/pull/79   Release: build 0.3.3-dev.10 released as v0.4.0

Flaky tests: none.   Bugs found and fixed: none.

---

## SCRUM-89: Choose an analytics tool and send the holding_added event

- Type: Task; status: Backlog; priority: Medium
- Parent: -
- Labels: -
- Created: 2026-12-19T00:44+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-31

### Description

Found in SCRUM-31 (run-ticket open items)

**Goal:** The analytics events the PRD lists (section 13) can be measured, as the Definition of Done asks.

**Today:** Adding a holding sends no `holding_added` event, and the app has no analytics tool. SCRUM-31 was merged without it (https://github.com/nguyenkhietnhan/tcgdane/pull/80).

**Scope:**

* The owner chooses a free-tier analytics tool.
* Send `holding_added` from `apps/web/src/app/cards/[id]/actions.ts`, and the other PRD events whose features are already built.

**Definition of done:**

* A saved holding shows up as `holding_added` in the chosen tool.
* Environment variable names are in `apps/web/.env.example`; no values are committed.

**Dependencies:** the owner's choice of tool.

**Priority:** Medium - a Definition of Done gap that blocks no feature.

---

## SCRUM-90: [Auth] Proxy redirect from sign-in drops refreshed session cookies

- Type: Bug; status: Backlog; priority: Medium
- Parent: -
- Labels: bug
- Created: 2026-12-19T01:29+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-32

### Description

Found in SCRUM-32 (run-ticket open items), PR https://github.com/nguyenkhietnhan/tcgdane/pull/82. The code is older than that PR.

**Environment:** `dev`, commit 289fe81. Found by reading the code; not reproduced.

**What happens today:** `apps/web/src/proxy.ts` calls `updateSession`, which may set refreshed session cookies on `response`. When a signed-in user opens `/sign-in` or `/forgot-password`, the proxy returns a new redirect response without those cookies.

**Why it is a problem:** if the refresh token was rotated on that request, the browser keeps the used one and the user can be signed out later.

**Expected result:** the redirect carries the same cookies as `response`.

**Suggested fix:** copy `response.cookies.getAll()` onto the redirect response, with a test.

**Files:** `apps/web/src/proxy.ts`, `apps/web/src/lib/supabase/proxy.ts`

---

## SCRUM-91: [Reset password] Reusing the current password shows only a generic error

- Type: Bug; status: Backlog; priority: Medium
- Parent: -
- Labels: bug
- Created: 2026-12-19T01:29+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-32

### Description

Found in SCRUM-32 (run-ticket open items), PR https://github.com/nguyenkhietnhan/tcgdane/pull/82. The code is older than that PR.

**Environment:** `dev`, commit 289fe81. Found by reading the code; not reproduced.

**Steps to reproduce:**

1. Open a password reset link.
2. Enter the current password as the new password and save.

**Actual result:** `mapAuthError` has no case for the provider code `same_password`, so the form shows "Something went wrong. Try again." and an error is reported to Sentry. Retrying never works.

**Expected result (proposal):** a password field message asking for a different password, not reported to Sentry.

**Suggested fix:** add the `same_password` case in `apps/web/src/lib/auth.ts`, with a test.

---

## SCRUM-92: [Forgot password] Decide whether the wait message may reveal that an account exists

- Type: Improvement; status: Backlog; priority: Medium
- Parent: -
- Labels: improvement
- Created: 2026-12-19T01:29+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-32

### Description

Found in SCRUM-32 (run-ticket open items), PR https://github.com/nguyenkhietnhan/tcgdane/pull/82. The code is older than that PR.

**Current behaviour:** `apps/web/src/app/forgot-password/actions.ts` shows the wait message when the provider returns a send rate limit. SCRUM-19 research R8 chose this.

**Problem:** the provider's per-user limit is expected to apply only to existing accounts, so two requests within a minute may show whether an email has an account, while the page otherwise answers the same for any email. This rests on Supabase Auth's documented behaviour and was not tried.

**Proposed improvement:** first confirm the behaviour. Then the owner decides: keep the message, or answer "sent" for the email send limit (or apply one wait to every email).

**Acceptance criteria (suggested):**

* The behaviour for an existing and an unknown email is confirmed.
* The owner's choice is recorded and the page matches it.



---

## SCRUM-93: [Card page] Dev server logs a Date.now() prerender error on /cards/[id]

- Type: Bug; status: Backlog; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-19T01:29+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-32

### Description

Found in SCRUM-32 (run-ticket open items), PR https://github.com/nguyenkhietnhan/tcgdane/pull/82.

**Environment:** local dev server (`npm run dev`) against a local Supabase, during a Playwright run.

**Actual result:**

```
Error: Route "/cards/[id]": Next.js encountered the unstable value `Date.now()` while prerendering.
    at CardPage (src\app\cards\[id]\page.tsx:59:9)
```

The tests that ran still passed.

**Expected result:** no prerender error.

**Likely cause (not confirmed):** `getCard` creates the Supabase client and reads before `await connection()`, as in SCRUM-49 and SCRUM-85 on other pages.

**Files:** `apps/web/src/app/cards/[id]/page.tsx`, `apps/web/src/lib/browse/card.ts`

### Comment, Nhan NGUYEN Khiet, 2026-12-19T14:42+0700

Seen again while testing SCRUM-36 (PR https://github.com/nguyenkhietnhan/tcgdane/pull/84): the dev server logged the `Date.now()` prerender error at `apps/web/src/app/cards/[id]/page.tsx:59` during the Playwright runs. That PR does not change the card page. The tests passed.

---

## SCRUM-94: [Add holding] A typed cost changes currency when the top-bar currency is switched

- Type: Bug; status: Backlog; priority: Low
- Parent: -
- Labels: bug
- Created: 2026-12-19T14:00+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-34

### Description

Found in SCRUM-34 (run-ticket open items)

**Environment:** `dev` after PR #83 (https://github.com/nguyenkhietnhan/tcgdane/pull/83). Found by reading the code; not reproduced.

**Preconditions:** a signed-in collector on a card page who has not chosen a currency in the add form's own currency field.

**Steps to reproduce:**

1. Show VND in the top bar.
2. In "Add to portfolio", type 250000 as the cost per unit.
3. Switch the top bar to USD.
4. Press Add.

**Actual result:** the add form's cost currency is `picked ?? currency` (`apps/web/src/components/portfolio/AddHoldingForm.tsx`, around line 65), so it follows the top bar while the typed number stays. The cost is saved as $250,000, which is within the USD limit. The form's currency dropdown does show USD.

**Expected result:** a typed amount keeps the currency it was typed in, or is cleared when the currency changes. A money amount must not silently change meaning, because it distorts gain/loss.

**Suggested fix:** fix the form's currency once a cost has been typed, or clear the cost when the currency changes.

**Severity and priority:** Low. It needs the currency to be switched while the form is half filled, and the saved cost can be edited afterwards.

---

## SCRUM-95: [Dashboard] One newly listed card blanks the longer value chart ranges

- Type: Improvement; status: Backlog; priority: Low
- Parent: -
- Labels: improvement
- Created: 2026-12-19T15:13+0700; resolved: -
- Other fields: {"Story point estimate":{"id":"customfield_10016"},"Sprint":{"id":"customfield_10020"}}
- Link: relates to SCRUM-37

### Description

Found in SCRUM-37 (run-ticket open items), PR https://github.com/nguyenkhietnhan/tcgdane/pull/85

**Current behaviour**
A dashboard chart range shows "not enough history" when any market-priced holding has no saved price on or before the range's first day.

**Problem**
Adding one card whose price history is short hides the longer ranges for the whole collection.

**Why it was built this way**
Counting that card as zero would draw a false rise, and back-filling its first price would make up values. It also matches the card page chart.

**Proposed improvement (needs the owner's decision)**
For example, draw the range from the cards that have history and say how many are left out, or start the line on the first day all cards have a price.

**Acceptance criteria**

* The owner chooses how a range with partial history is shown.
* One short-history card no longer hides a range without explanation.

**Files**
`apps/web/src/lib/portfolio/dashboard.ts`, `apps/web/src/components/portfolio/DashboardChart.tsx`

**Priority**
Low: the totals are correct and history fills in over time.
