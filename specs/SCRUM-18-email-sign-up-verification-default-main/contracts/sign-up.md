# Contract: sign-up, verification, resend

## Pages and routes

| Address | Kind | Purpose |
|---|---|---|
| `/sign-up` | page | Form: email, password. Shows field errors, a form error, and the "check your email" state with a resend button. |
| `/auth/confirm?token_hash=…&type=email` | GET route | Verifies, starts the session, redirects to `/?verified=1`. On failure redirects to `/sign-up?error=link` (expired or used). |

## Server actions (`src/app/sign-up/actions.ts`)

| Action | Input | Result |
|---|---|---|
| `signUp` | email, password | `{ status: "check-email", email }` or `{ status: "error", field?: "email" \| "password", message }` |
| `resendVerification` | email | `{ status: "sent" }` or `{ status: "error", message, retryAfterSeconds? }` |

## Messages

| Case | Message |
|---|---|
| Duplicate email | "This email is already in use." |
| Password under 8 | "Use at least 8 characters." |
| Malformed email | "Enter a valid email address." |
| Resend too soon | "Please wait N seconds before asking for another email." |
| Expired or used link | "This link has expired or was already used. Send a new one." |
| Network or service failure | "Something went wrong. Try again." (reported to monitoring without email or password) |

## Data layer

Unverified writes to profile, portfolio, holding and watch fail with a permission error (see [data-model.md](../data-model.md)). Who may do what otherwise: `specs/SCRUM-14-database-schema-v1/contracts/data-access.md`.
