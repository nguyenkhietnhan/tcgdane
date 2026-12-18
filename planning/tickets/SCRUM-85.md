# SCRUM-85: [Portfolio] Dev server logs a Date.now() prerender error on /portfolio

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-85
- **Story ID:** No matching story (bug found in SCRUM-27)
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for
Signing in opens `/portfolio`, and the dev server logs "Route "/portfolio": Next.js encountered the unstable value `Date.now()` while prerendering" (SCRUM-85). The page should render with no such error. Nothing visible changes.

## 2. User story analysis
A bug fix with no new user-facing behaviour, so the user story format and INVEST check are skipped.

- **Purpose:** keep server logs (and error monitoring) free of noise, so real problems are not hidden.
- **Main flow:** sign in, `/portfolio` opens, the portfolio list (or sign-in prompt) shows, the server log has no prerender error.
- **Likely cause (not yet verified):** `Content` in `apps/web/src/app/portfolio/page.tsx` calls `supabase.auth.getUser()` without `await connection()` first. The session load calls `Date.now()`. `TopBar.tsx` does call `connection()` (SCRUM-49, `apps/web/CLAUDE.md`). Probably `partialPrefetching` renders the page with cookies but without a request, so `cookies()` alone does not hold the render back.
- **Edge cases:** signed out (sign-in prompt), auth service failure (error boundary, must stay an error), portfolio read failure (error boundary), Supabase variables missing (sign-in prompt). `connection()` must be outside the `try`/`catch`, so its prerender interruption is not swallowed.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | No `Date.now()` prerender error for `/portfolio` when a signed-in user opens it on the dev server | Clear | SCRUM-85 "Expected result" |
| 2 | The page behaves as before: signed in shows portfolios, signed out shows the sign-in prompt, auth failure shows the error state | Missing | Proposal, to prevent a regression |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-27 | Jira link "relates to" | Done | None; it is where the error was seen |
| SCRUM-49 | ticket notes | Merged | Gives the fix pattern |
| Local Supabase (Docker) | implied, to reproduce | Running | None. `apps/web/.env.local` names the hosted project, so reproduction must override the variables with the local ones |

## 5. Conflicts between Jira, sprint plan and PRD
None found. The bug is not a planned story, so the plan and CSV have no row for it. It sits in sprint S2 with priority Low.

## 6. Technical approach and subtasks
1. Reproduce on the dev server with the local Supabase: sign in, open `/portfolio`, read the log.
2. Add `await connection()` at the start of `Content`, before the Supabase client and outside the `try`.
3. Confirm the error is gone the same way, and check other pages that read the user during render (`/reset-password`) for the same error.
4. Add a unit test that fails if the session is read before `connection()`; keep the existing portfolio browser tests green.
5. Update `apps/web/CLAUDE.md` if the rule for private pages needs to say it.

Size: well under 1 point. No estimate is set.

## 7. Risks and open questions
1. Does the error reproduce, and is `connection()` enough? Settled during the work (subtasks 1 and 3).
2. Does `/reset-password` log the same error? If reproduced, fix it in the same way (same cause, proposal); otherwise leave it.

## 8. Verdict
**Ready to start.** The expected result is testable, nothing blocks, and the open questions are answered by doing the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- Criterion 2 (missing from Jira): must the page behave as before? → Yes. Signed in shows the portfolios; signed out, or Supabase variables missing, shows the sign-in prompt; an auth-service failure or a failed portfolio read shows the error state.
- What if `/reset-password` logs the same `Date.now()` prerender error? → If it reproduces, fix it the same way (`await connection()` before the session read, outside any `try`) in this ticket and say so in the pull request; if it does not, leave the page unchanged.
- How are criteria 1 and 2 tested? → Reproduce before the fix and recheck after it on the dev server with the local Supabase; add a unit test that fails if `/portfolio` reads the session before `connection()`; keep the existing portfolio browser tests passing.
- If `await connection()` does not remove the error? → Find the actual source of the `Date.now()` read and fix that, keeping the behaviour in criterion 2.

### Notes
- The error was seen only in test-run server logs and has not been reproduced by hand; the cause in section 6 is still unverified.

### Owner answers
(Left for the owner. Keep whatever is written here.)
