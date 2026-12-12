# SCRUM-18: A-01 Email sign-up, verification, default Main

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-18
- **Story ID:** A-01
- **Analyzed:** 2026-12-12
- **Verdict:** Ready to start

## 1. What the ticket asks for

A visitor can create an account with an email and a password.

- A verification email is sent. Until the address is verified, the user cannot save data.
- A portfolio called "Main" is created automatically.
- Clear errors for an email already in use and for a weak password.

5 points, Sprint S1 (active, ends 2026-12-18), Must, priority High, To Do, unassigned, no comments (SCRUM-18). Parent epic: SCRUM-6 Auth.

## 2. User story analysis

- **Who, what, why:** visitor; create an account; so the collection is saved.
- **Format:** the "so that" is folded into the "I want" ("I want to create an account so my collection is saved"). Acceptable.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Blocked only by F-02 and F-04, both Done. A-02, H-01 and S-01 wait on it. |
| Negotiable | Pass | Verification and Main rules are fixed, the screens are open. |
| Valuable | Pass | Nothing user-owned can be saved without it. |
| Estimable | Pass | Supabase Auth is a known tool. |
| Small | Partial | 5 points covers the form, the email flow, the database trigger, the verified-only rule and tests. Fits one sprint but is the biggest S1 auth story. |
| Testable | Pass | Each criterion can be checked (see section 3). |

- **Main flow:** open sign-up, enter email and password, submit, see "check your email", open the link, the address is verified.
- **Edge cases:** duplicate email; weak password; invalid email format; verification link expired or used twice; user closes the tab before verifying; resend of the email; network failure; a verified user whose "Main" is missing.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Sign-up with email and password | Clear | Email only, per PRD D16. |
| 2 | A verification email is sent | Clear | Needs an email sender. See risk R2. |
| 3 | Unverified users cannot save data | Ambiguous | Two readings: (a) an unverified user cannot sign in at all; (b) they can sign in but every write is refused. Proposal: enforce in the database (policies on portfolio, holding, watch require a confirmed email) so it holds whatever the UI does. Test with pgTAP. |
| 4 | "Main" is created automatically | Ambiguous | PRD 15 item 5 says "at sign-up". Proposal: a database trigger on `auth.users` insert creates the profile row and "Main" in one transaction, so it cannot be skipped or duplicated. |
| 5 | Error for duplicate email | Ambiguous | Showing "already registered" reveals which emails have accounts. Proposal: show it, as the ticket asks, and accept the trade-off for the MVP (see question 2). |
| 6 | Error for weak password | Ambiguous | "Weak" is not defined. Proposal: minimum 8 characters, matching the error shown by the form and the Supabase setting. |
| M1 | Verification link lands on a page that says the result | Missing | Needs a callback route and a message for an expired or used link. |
| M2 | Resend the verification email | Missing | Without it a lost email locks the user out. Proposal: a resend button with a short cooldown. |
| M3 | Signed-in state shown in the top bar | Missing | The shell shows sign-in as unavailable (F-04). Proposal: link it to sign-up and show the account menu once signed in. Full sign-in is A-02. |
| M4 | Analytics event `sign_up` (PRD 13) | Not applicable now | There is no analytics tool yet; the Definition of Done skips this until there is one. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-14 F-02 Database schema v1 | Jira, plan | Done | Provides `profile` and `portfolio` with RLS. Does not create "Main" or check verification (SCRUM-14 report left both to this story). |
| SCRUM-16 F-04 App shell, Sentry | Jira, plan | Done | Provides the shell and shared states. |
| Hosted Supabase project and email sender | Implied (PRD 12) | Unknown | Blocks manual testing and the preview, not the build. `.env.example` has the variable names; no code reads them yet. Local work uses `supabase start`. |
| SCRUM-19 A-02 Sign-in | Jira | Backlog | Blocked by this story. |
| SCRUM-30 H-01 Portfolio CRUD | Jira | Backlog | Blocked by this story. |
| SCRUM-42 S-01 Account deletion | Jira | Backlog | Blocked by this story. |

## 5. Conflicts between Jira, sprint plan and PRD

None found. Points (5), sprint (S1), priority (Must) and dependencies (F-02, F-04) agree in Jira, the plan and the CSV. PRD US-1.2 says "a default empty portfolio"; the plan and PRD 15 name it "Main". Use "Main".

## 6. Technical approach and subtasks

Stay with Supabase Auth (PRD 12, D16) and Next.js 16. Read the guide in `node_modules/next/dist/docs/` first.

1. **Migration** (`npx supabase migration new`): a trigger function (security definer, fixed search path) that inserts the `profile` row and the portfolio "Main" when a row is added to `auth.users`; policies on portfolio, holding and watch that also require a confirmed email. pgTAP tests: Main is created once; an unverified user's insert is refused; a verified user's insert works; `access_coverage` still passes.
2. **Supabase client setup** with `@supabase/ssr` for server and browser, reading the variables already in `.env.example`. Unit test the helper that reads them.
3. **Sign-up page** `/sign-up` (form, validation, errors for duplicate email and weak password, "check your email" state, resend). Test with `renderToStaticMarkup`.
4. **Verification callback route** and result page (success, expired, already used).
5. **Shell**: link the top bar's sign-in item to sign-up; keep sign-in itself for A-02.
6. **Docs**: `.env.example`, `CLAUDE.md` (auth now exists), Supabase auth settings noted in the PR (confirmations on, minimum password length).
7. Sentry: error boundary calls `Sentry.captureException`; never send the email or password.

Size: about right for 5 points, with the database work and the unknown email setup as the risk.

## 7. Risks and open questions

Risks:

- R1. Row-level rules that wrongly block verified users, or let unverified users through. Covered by subtask 1 tests.
- R2. Supabase's built-in email sender is limited on the free plan (general knowledge, not verified); the preview may only send a few emails an hour. Custom SMTP would be a new account and possibly cost (owner only).
- R3. Anything applied to the hosted project (auth settings, redirect URLs, migration) is a manual step for the owner.

Open questions (none block the start):

1. Password rule: is "at least 8 characters" enough for "weak"? Proposal: yes, because Supabase can enforce it.
2. Is it acceptable that the duplicate-email error reveals that an account exists? Proposal: yes for the MVP, as the ticket asks.
3. Where do users land after verifying? Proposal: the home page with a confirmation message, since the dashboard does not exist yet.

## 8. Verdict

**Ready to start.** Both blockers are Done and the open questions have sensible defaults. The hosted-project steps are manual and do not stop the build.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-12
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Meaning of "unverified users cannot save data" → unverified users may sign in, but database policies on portfolio, holding and watch require a confirmed email; tested with pgTAP. This is the ticket's own rule, enforced in the database.
- Creating "Main" → a security-definer trigger on `auth.users` insert creates the profile row and the portfolio "Main" in one transaction (PRD 15 item 5: create it at sign-up).
- Weak password → minimum 8 characters, enforced by the form and the Supabase setting.
- Duplicate email → show an "already in use" error, as the ticket asks. The implementation must detect the case itself, because Supabase hides it by default when confirmations are on.
- Missing criteria M1 (verification callback page with success, expired and used-link results), M2 (resend button with a short cooldown) and M3 (top bar sign-in item links to sign-up; full sign-in stays in A-02) → build them. They fill gaps the ticket's goal needs and add no new data.
- Where users land after verifying → the home page with a confirmation message.
- M4 analytics event `sign_up` → skipped, since no analytics tool exists.

### Notes
- Hosted Supabase project, email sender, auth settings (confirmations on, minimum password length, redirect URLs) and the hosted migration are manual steps for the owner. List them in the PR. The build, tests and CI do not depend on them. If the free built-in email sender is too limited, custom SMTP would be a separate owner decision, not part of this ticket.
- Docker is not installed locally (SCRUM-14 report), so database tests run in the `database` CI job.
- Jira, dependency statuses (SCRUM-14 and SCRUM-16 Done; SCRUM-19, SCRUM-30 and SCRUM-42 Backlog), points, sprint and the criteria text all match the report, the plan and the CSV.

### Owner answers
(Left for the owner. Keep whatever is written here.)
