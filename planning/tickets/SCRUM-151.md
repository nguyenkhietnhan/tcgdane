# SCRUM-151: [Analytics] Count Google sign-ups, not only email sign-ups

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-151
- **Story ID:** No matching story (open item of SCRUM-143)
- **Analyzed:** 2027-01-02
- **Verdict:** Ready to start

## 1. What the ticket asks for
Record the existing `sign_up` analytics event once when "Continue with Google" creates a new account. A returning user is not counted, and no personal data is sent.

## 2. User story analysis
Technical improvement to measurement, not a user story, so the story format and INVEST check are skipped.

- Main flow: a visitor presses Continue with Google, Google returns, the library creates a new account, the first page the browser shows records `sign_up` once.
- Edge cases: returning Google user (not counted); Google account linked to an existing email account, including an unverified one that Google claims (not counted, the account already exists); reload or back after the event (not counted again); failed or cancelled Google return (nothing); no analytics website ID (nothing is sent).

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
| - | --- | --- | --- |
| 1 | A new account made with Google records one `sign_up` event (SCRUM-151) | Clear | |
| 2 | Signing in to an existing account with Google records none (SCRUM-151) | Clear | |
| 3 | The event carries no personal data (SCRUM-151) | Clear | `track()` already strips data from `sign_up` |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
| --- | --- | --- | --- |
| SCRUM-143 analytics | ticket | merged (`lib/analytics/track.ts` exists) | none |
| SCRUM-147 Umami website ID | code | app live on the host | sending only, not the code |
| Google client set up by the owner | CLAUDE.md | Unknown in production | does not block building; a real Google round trip cannot be automated |

## 5. Conflicts between Jira, sprint plan and PRD
None found. PRD section 13 lists `sign_up`.

## 6. Technical approach and subtasks
Proposal:
1. `signInWithGoogle` also passes `newUserCallbackURL`: the same return path with a fixed marker query. Better Auth uses it only when the callback registers a new account (`isRegister`), so returning and linked accounts go to the plain `callbackURL`.
2. The client `Analytics` component (root layout) reads the marker, calls `track({ name: "sign_up" })` once and removes the marker from the address with `history.replaceState`.
3. Put the marker logic in `lib/analytics` as pure functions, with Vitest tests for both, and a test of the action's arguments.

Size: under 1 point.

## 7. Risks and open questions
1. Someone could open a URL with the marker by hand and add one count. Accepted: counts are not a security or money value, and the ticket asks for no server-side analytics.
2. A return path that already has a query must keep it (cover in tests).

## 8. Verdict
Ready to start. The criteria are testable and the library supports the new-account signal.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2027-01-02
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is a new Google account detected and recorded? → `signInWithGoogle` also passes `newUserCallbackURL`: the same return path as `callbackURL` plus the fixed query `signup=google`. The client `Analytics` component calls `track({ name: "sign_up" })` once when it sees that query (after the sender is set), then removes only that parameter with `history.replaceState`. No server-side analytics.
- What happens to a return path that already has a query or a fragment? → Both are kept; the marker goes in the query, before any fragment, and removing it leaves the rest of the address unchanged.
- A hand-typed address with the marker adds one count; is that acceptable? → Yes, accepted.
- How are the criteria tested when a real Google round trip cannot be automated? → Vitest tests of the marker functions and of the arguments `signInWithGoogle` passes (`callbackURL` without the marker, `newUserCallbackURL` with it). The choice between the two addresses is Better Auth's (`isRegister`, version 1.7.31).
- Does the ticket wait for the owner's Google client in production? → No. It does not block building or finishing this ticket.

### Notes
- Checked: Jira has the same three criteria and no comments; SCRUM-143 is Done; `signInWithGoogle` passes no `newUserCallbackURL` today; in Better Auth 1.7.31 `isRegister` is false for an existing account with the same email, including an unverified one.
- No live Google sign-up was observed by this review; if the Google client is set in production, one manual sign-up with a new Google account would confirm the event reaches Umami.

### Owner answers
(Left for the owner. Keep whatever is written here.)
