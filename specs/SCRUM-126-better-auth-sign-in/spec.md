# Feature Specification: Sign-in on the app's own database (SCRUM-126, A-01)

**Created**: 2026-12-23. **Status**: Ready. **Source**: Jira SCRUM-126, `planning/tickets/SCRUM-126.md` (section 9 is binding).

## User scenarios

1. **Sign up and verify (P1).** A visitor signs up with email and password, gets an email in the local inbox, opens the link and is signed in on the card they came from, else on the home page.
2. **Sign in and out (P1).** A verified collector signs in and returns to the card; signs out to the home page. An unverified one is told to verify and can send the link again.
3. **Reset the password (P2).** A collector asks for a link, chooses a new password, is sent to sign-in with "Password changed", and signs in with it.
4. **Google (P2).** With the owner's Google client configured, sign-in and sign-up offer "Continue with Google". Without it, nothing Google is shown or reachable.

## Requirements

- **FR-001** Accounts live in the app's own database. One account per email, whatever its letter case. Signing up with a used email says "This email is already in use."
- **FR-002** Passwords have at least 8 characters.
- **FR-003** An unverified account cannot sign in with a password and cannot save data.
- **FR-004** Verification and reset emails go to the configured mail server (locally the inbox). Each link works once, for one hour. A used or expired link shows the "link expired" message.
- **FR-005** Forgot-password answers the same for any well-formed email, also when sending fails.
- **FR-006** The new-password form works only right after a reset link. A reset ends every session and marks the email verified.
- **FR-007** The return path (`?next=`, `return-to` cookie) behaves as today.
- **FR-008** The app limits one verification or reset email per address per 60 seconds, and 10 failed sign-ins per 5 minutes per email and client address. Also 30 sign-in attempts per email from any address (an address the account has signed in from is not held by this), 10 email requests per client per 10 minutes, and 200 emails sent per hour in all. Counters are in memory.
- **FR-009** No IP address or browser name is stored.
- **FR-010** A Google sign-in whose email Google reports as verified joins the account with that email. If that account was never verified, its password and sessions are removed first and the email is marked verified. An email Google does not report as verified is never linked.
- **FR-011** Only the Google callback of the library's web endpoints is reachable, and only when Google is configured.
- **FR-012** The session database access is limited to the account tables.
- **FR-013** Signed-in collectors see "Your portfolios are unavailable right now." on the portfolio pages, and the card page keeps its "unavailable" line, until SCRUM-125. Currency choice is kept in the browser only until then.
- **FR-014** `proxy.ts` sends a signed-in visitor away from `/sign-in` and `/forgot-password`, and keeps the session fresh. It protects no page.
- **FR-015** Pages and the build still work without a database or secret: visitors appear signed out.

## Edge cases

Database or mail server down (generic message, reported without email or password); tampered link; second account attempt with other letter case; reset link for an unverified account.

## Success criteria

- **SC-001** Sign-up, verify, sign-in, sign-out, reset and return-to-card all work against the local database and inbox.
- **SC-002** `npm run lint`, `typecheck`, `test`, `db:test` and `build` pass.

## Assumptions

Playwright tests that sign in through Supabase are updated later (T-01). Account deletion is SCRUM-127. Styling is SCRUM-142.

## Clarifications

### Session 2026-12-23
- Q: Where does a reset end? A: Sign-in with "Password changed" (gate).
- Q: How long do links last? A: One hour.
- Q: What name does an email account get? A: None (empty); the menu shows the email, as today.
