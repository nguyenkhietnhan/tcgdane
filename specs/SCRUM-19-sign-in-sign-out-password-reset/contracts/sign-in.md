# Contract: pages, actions and routes

| Path | Kind | Who | Behaviour |
|---|---|---|---|
| `/sign-in` | page + server action `signIn` | signed out (signed in → `/portfolio`) | Fields `email`, `password`. Success → `/portfolio`. Errors: field errors (`email`, `password`), `invalid_credentials` message, `email_not_confirmed` state with resend, generic retryable message. Email is kept on error. |
| `/forgot-password` | page + server action `requestReset` | signed out (signed in → `/portfolio`) | Field `email`. Neutral success message for any well-formed email; wait message on rate limit; `?error=link` shows the expired-link message. |
| `/auth/confirm` | route GET | anyone | Query `token_hash`, `type` in `signup`, `email`, `recovery`. `recovery` success → sets `pw-reset` cookie, redirect `/reset-password`; failure → `/forgot-password?error=link`. Other types as in A-01. Targets are fixed. |
| `/reset-password` | page + server action `setNewPassword` | needs session and `pw-reset` cookie, otherwise → `/forgot-password?error=link` | Field `password` (min 8). Success → `/portfolio`. Weak password → same message as sign-up. |
| `signOut` | server action (form post from the account menu) | signed in | Ends the session, redirects to `/`. |
| `src/proxy.ts` | proxy | every page request except static files | Refreshes the session; signed-in visitor on `/sign-in` or `/forgot-password` → redirect `/portfolio`. |

Messages come from `lib/auth.ts` (`MESSAGES`). None of them reveals whether an email has an account.
