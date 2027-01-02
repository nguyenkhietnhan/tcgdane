# SCRUM-155: [Sign-up] Email verification link redirects to https://0.0.0.0:3000 behind the host proxy

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-155
- **Story ID:** No matching story (Bug found in the SCRUM-145 dry run)
- **Analyzed:** 2026-12-25
- **Verdict:** Ready to start

## 1. What the ticket asks for

Behind the host's reverse proxy the app builds redirect addresses from the internal address it sees (`0.0.0.0:3000`). After clicking the link in the verification or password reset email, the user lands on a dead page. The redirects must use the public address set in `AUTH_URL` / `APP_URL`.

## 2. User story analysis

This is a bug, so no user story format or INVEST check.

- **Purpose:** a new collector finishes sign-up, or resets a password, on the public site.
- **Main flow:** open the email link, the app verifies it, sets the session cookie and redirects to the saved path on the public address.
- **Edge cases:** bad, expired or used link (failed page, public address); reset link (`/reset-password`); no saved return path (`/?verified=1`); invalid saved path (ignored, `safeReturnPath`); signed-in user opening `/sign-in` or `/forgot-password` (`proxy.ts`).
- **Observed in the code:** `verifyEmail` runs before the redirect, so the email is already verified and the session cookie is set on the public host's response. This answers the ticket's "not checked" point from the code only; it was not checked on the host.

## 3. Acceptance criteria

The ticket has an "Expected result" instead of a criteria list. The criteria below are proposals taken from it and from the suggested fix.

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The verification link redirects to the `APP_URL` / `AUTH_URL` origin, on the saved path or `/?verified=1`, with the session cookie, even when the request URL is `http://0.0.0.0:3000` | Clear | Ticket "Expected result" |
| 2 | The reset link redirects to `/reset-password` on the same public origin | Clear | Ticket: "Password reset links have the same fault" |
| 3 | A failed link redirects to `/sign-up?error=link` or `/forgot-password?error=link` on the public origin | Clear | `route.ts` line 16 |
| 4 | A signed-in user sent away from `/sign-in` or `/forgot-password` stays on the public origin | Clear | Ticket "Places": `proxy.ts` line 26 |
| 5 | A Vitest test covers the confirm route with an internal request URL | Clear | Ticket "Suggested fix" |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-145 dry run | Ticket "Environment" | Merged into `dev` | None |
| `APP_URL` or `AUTH_URL` set on the host | Ticket "Preconditions" | Set on the dry-run site | None; already required for email links (`config.ts`) |
| Check on the host site | Ticket "Steps to reproduce" | Needs a deploy of `dev` | Manual step after merge; blocks neither start nor merge |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Ticket is unplanned | Bug in Sprint 5 | No story in the backlog | Not covered | Leave it as a Jira-only bug, like other defects |

## 6. Technical approach and subtasks

1. In `apps/web/src/app/auth/confirm/route.ts` build all three redirect targets on `appUrl()`.
2. In `apps/web/src/proxy.ts` build the signed-in redirect on `appUrl()`.
3. Add Vitest tests in `tests/confirm-route.test.ts` and `tests/proxy.test.ts`: request URL `http://0.0.0.0:3000`, `APP_URL` set to a public address, assert the full redirect address.
4. Run lint, type check and tests.

No database, dependency or environment variable change. Size: under 1 point.

## 7. Risks and open questions

No open question blocks the work.

- A visitor who opens the app at an address other than `APP_URL` (for example `127.0.0.1` against `localhost`) is now moved to the `APP_URL` origin by these redirects. Sign-in already needs `APP_URL` to match the address used, so this is accepted.
- The fix cannot be confirmed on the host from here; the owner redeploys and clicks a new verification link.

## 8. Verdict

**Ready to start.** The cause is confirmed in the code, the expected behaviour is stated, and nothing blocks the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-25
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- The ticket has no criteria list; which criteria apply? → Criteria 1 to 5 in section 3 are the acceptance criteria.
- Where do the redirect addresses come from? → Every redirect in `app/auth/confirm/route.ts` and in `proxy.ts` is built on `appUrl()` (`AUTH_URL`, else `APP_URL`), never on `request.url` or forwarded headers. Paths and the `safeReturnPath` checks stay as they are.
- A visitor uses an address other than `APP_URL` → the redirects move them to the `APP_URL` origin; no special handling.
- `APP_URL` and `AUTH_URL` both unset in production → no new fallback; the address is a required setting.
- How is the fix tested? → Vitest in `tests/confirm-route.test.ts` and `tests/proxy.test.ts`, with request URL `http://0.0.0.0:3000` and `APP_URL` set to a public address, asserting the full redirect address for the verified, reset, failed and signed-in cases. The check on the host is an owner step after merge and does not block the merge.
- The bug has no backlog story → it stays a Jira-only bug; the sprint plan and CSV are not changed.

### Notes
- Jira shows SCRUM-145 as "In Testing"; its code is merged into `dev` (PR #110). It does not block this ticket.
- The fix reaches the dry-run site only after the owner deploys the new `dev` there and tries a new verification link.
- `route.ts` line 16 builds the failed address outside the `try`, so with `appUrl()` there an unset address in production gives an error page instead of the failed-link redirect.
- `e2e/web/run-e2e.mjs` already sets `APP_URL` and `AUTH_URL` to the port it starts the app on, so the browser tests are not affected.

### Owner answers
(Left for the owner. Keep whatever is written here.)
