# Research: Sign-in, sign-out, password reset

## R1: Session refresh in Next.js 16
- **Decision**: `src/proxy.ts` (the new name for middleware) builds a Supabase server client on the request, calls `getUser()` to refresh the cookie, and copies refreshed cookies onto the response. Matcher skips static files and images.
- **Rationale**: Server Components cannot set cookies, so only the proxy can keep a session alive across reloads (FR-006). `getUser()` checks the token with the auth server, unlike `getSession()`.
- **Alternatives**: refresh in a layout (cannot set cookies); client-side refresh (needs browser client and exposes tokens).

## R2: Showing the user in the top bar with `cacheComponents`
- **Decision**: the top bar reads the user in an async server component inside `<Suspense>` with a signed-out fallback, then passes `email` to `AccountMenu`.
- **Rationale**: reading cookies is request data and must sit behind a Suspense boundary (same pattern as the sign-up page's `searchParams`).
- **Alternatives**: client fetch of the user (flicker, extra endpoint).

## R3: Keeping signed-in users off `/sign-in` and `/forgot-password`
- **Decision**: do it in the proxy, which already has the user.
- **Rationale**: one place, no page flash. `/reset-password` is excluded; it has its own rule (R6).

## R4: Sign-in errors
- **Decision**: `signInWithPassword`. Code `invalid_credentials` (wrong password and unknown email) maps to one message; `email_not_confirmed` maps to the verify-your-email state with the resend button from A-01 (`resendVerification`); network or other errors map to a retryable generic message and are reported to Sentry without the email or the provider text.
- **Rationale**: Supabase returns the same `invalid_credentials` for both cases, so no account enumeration (FR-003). Verified against the A-01 pattern in `lib/auth.ts`.

## R5: Reset link
- **Decision**: new email template `recovery.html` linking to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`. `/auth/confirm` accepts `recovery` as a third type, verifies it (which starts a session), and redirects to the fixed `/reset-password`. A bad, used or expired token redirects to `/forgot-password?error=link`. `otp_expiry` is set to 3600 in `supabase/config.jsonc`; each token is single use.
- **Rationale**: reuses the A-01 route and token-hash approach (works in any browser, so no PKCE verifier cookie is needed; spec edge case "different browser").
- **Alternatives**: `redirectTo` with PKCE code exchange (fails when opened in another browser).

## R6: Who may use `/reset-password`
- **Decision**: `/auth/confirm` sets a short-lived httpOnly `pw-reset` cookie (one hour) when a recovery token verifies. The page and the action require it plus a session; the action clears it.
- **Rationale**: otherwise any signed-in user could open `/reset-password` and change the password without the old one. The cookie ties the form to a real reset link.

## R7: Finishing a reset
- **Decision**: `updateUser({ password })`, then `signOut({ scope: "others" })`, clear the cookie, redirect to `/portfolio`. A weak password error keeps the link and cookie valid.
- **Rationale**: matches clarified spec (stay signed in here, other sessions end).

## R8: Reset request response and rate limit
- **Decision**: `resetPasswordForEmail`. Always show the neutral message, except for `over_email_send_rate_limit` and `over_request_rate_limit`, which show the wait message (reusing `mapAuthError`). Other errors are reported to Sentry and still show the neutral message only when the error is not a network failure; network failure shows the retryable error.
- **Rationale**: FR-009, FR-012, FR-014. The one-email-a-minute setting already exists.

## R9: Sign-out
- **Decision**: server action `signOut()` then `redirect("/")`; the account menu posts a form to it.
- **Rationale**: works without JavaScript and clears the cookies server side.

## R10: Landing page
- **Decision**: `/portfolio` (existing placeholder) is the dashboard target (section 9, auto-accepted).
