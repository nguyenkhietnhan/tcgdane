# SCRUM-19: A-02 Sign-in, sign-out, password reset

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-19
- **Story ID:** A-02
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

A user with a verified account can sign in with email and password, sign out, and reset a forgotten password by email. Valid credentials lead to the dashboard; a wrong password shows a clear error. The reset link works once and expires. The session survives page reloads.

## 2. User story analysis

- **Who, what, why:** a user who already has an account, wants to return to their data.
- **Format:** "As a user, I want to return to my data." The benefit is the goal itself; acceptable.

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | Blocked only by A-01 (Done). A-03 and H-09 wait on it. |
| Negotiable | Pass | UI details are open. |
| Valuable | Pass | Without it a signed-up user cannot come back. |
| Estimable | Pass | 3 points; sign-up already built the Supabase server client and the email template pattern. |
| Small | Pass | Three flows, one form each. |
| Testable | Partial | "Dashboard" and "clear error" need a concrete reading (see section 3). |

- **Main flow:** open sign-in, enter email and password, land on the dashboard; reload and stay signed in; sign out. Forgot password: enter email, receive a link, set a new password, then sign in.
- **Edge cases:** unknown email and wrong password (same message, no account enumeration); unverified email; network failure; reset link expired or already used; reset for an unknown email (same neutral message); weak new password; signed-in user opening `/sign-in`; reset email rate limit (one a minute in `supabase/config.jsonc`).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Valid credentials land on the dashboard | Ambiguous | No dashboard exists yet (E6 is Sprint 4+). Proposal: land on `/portfolio` (the placeholder page the shell already has). |
| 2 | A wrong password shows a clear error | Clear | One generic "email or password is incorrect" message for unknown email and wrong password. |
| 3 | Reset link by email works | Clear | Link opens a "set new password" page; after it, the user can sign in with the new password. |
| 4 | Reset link expires | Ambiguous | Proposal: Supabase one-hour default, and a used link cannot be reused; expired or used links show a clear message with a way to request a new one. |
| 5 | Session persists across reloads | Clear | Cookie session refreshed on the server. |
| M1 | Sign-out | Missing (in the title) | Account menu shows the signed-in state and a sign-out action; after it, the user is signed out. |
| M2 | Unverified user signing in | Missing | Proposal: show "verify your email first" with the resend option from A-01. |
| M3 | Top bar | Missing | Sign-in item links to `/sign-in`; account menu shows the user when signed in (A-01 left this for A-02). |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-18 A-01 sign-up | Jira, plan, CSV | Done | Blocker, cleared. Gives the Supabase client, auth rules and email template. |
| SCRUM-20 A-03 guest browsing | Jira | Backlog | Blocked by this ticket. |
| SCRUM-39 H-09 watchlist | Jira | Backlog | Blocked by this ticket. |
| Hosted Supabase settings (redirect URL for reset, reset email template) | Implied | Manual | Does not block the build; a manual step for the owner. |

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan (A-02, 3 points, S1, Must, depends on A-01) and CSV agree. PRD D16 (email only) and US-1.3 fit.

## 6. Technical approach and subtasks

1. `lib/auth.ts`: sign-in and reset messages and validation, with unit tests.
2. Session refresh: add the Next.js proxy/middleware that refreshes the Supabase cookie session (read the Next.js 16 docs in `node_modules/next/dist/docs/` first), plus the browser-safe server client use. Test: session still valid after reload.
3. `/sign-in` page and server action: generic error, unverified handling, redirect to `/portfolio`; redirect away if already signed in.
4. Sign-out server action and top bar account menu showing the user and sign-out.
5. `/forgot-password` (request link, neutral response) and `/auth/reset` callback plus `/reset-password` form (new password, same rules as sign-up).
6. Reset email template in `supabase/templates/` and `supabase/config.jsonc` (redirect URL, expiry).
7. Vitest tests for each; document the hosted steps and update `apps/web/CLAUDE.md`.

Size: about 9 hours of work against 3 points (about 9 hours): consistent.

## 7. Risks and open questions

1. Landing page: "dashboard" does not exist yet. Default: `/portfolio`.
2. Reset link lifetime: default one hour, single use.
3. Hosted Supabase redirect URL and email template must be set by hand (owner).
4. Analytics events: none exist yet, skipped as in A-01.

## 8. Verdict

**Ready to start.** The only blocker is Done and the open questions have sensible defaults.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
None. All eight headings are present, the verdict matches section 8, and every criterion is marked. Jira (no comments; SCRUM-18 Done; blocks SCRUM-20 and SCRUM-39), the sprint plan and the CSV agree on A-02 (3 points, S1, Must, depends on A-01). The repo has no proxy or middleware and no `/sign-in` yet, and `resendVerification` exists in `sign-up/actions.ts`, so the report's claims about what exists are right.

### Needs owner
None.

### Auto-accepted
- Where "dashboard" lands (no dashboard exists until E6) → sign in redirects to `/portfolio`, the existing placeholder page.
- Reset link lifetime and reuse → Supabase default of one hour (`otp_expiry` 3600), single use; an expired or used link shows a clear message with a way to request a new one.
- Wrong password and unknown email → one generic "email or password is incorrect" message, same neutral response for reset on an unknown email.
- Sign-out (M1), unverified sign-in (M2: "verify your email first" with the A-01 resend) and top bar sign-in item and account menu (M3) → built as proposed. These fill gaps the ticket's goal needs.
- Analytics events → skipped, as in A-01.

### Notes
- Hosted Supabase needs the reset redirect URL and the reset email template set by hand (owner, outside the repo). It does not block building or testing locally; mention it in the PR and the docs.
- `supabase/config.jsonc` has `max_frequency` 1m on email and a low `email_sent` rate limit. Reset testing may hit it.
- Sprint S1 ends 2026-12-18.

### Owner answers
(Left for the owner. Keep whatever is written here.)
