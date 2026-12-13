# Data Model: Sign-in, sign-out, password reset

No database change and no migration. The feature uses what Supabase Auth already stores.

| Entity | Where | Notes |
|---|---|---|
| Account | `auth.users` | email, password hash, `email_confirmed_at`. Created in A-01. |
| Session | Cookies set by Supabase (`sb-*`) | Refreshed by the proxy; ends on sign-out, password reset (other sessions) or expiry by the auth service. |
| Reset link | Auth one-time token | Valid 3600 seconds, single use, sent by email. |
| Reset marker | httpOnly cookie `pw-reset` | Set when a recovery token verifies, max age 3600 seconds, cleared after the new password is saved. Holds no personal data. |

State transitions: signed out → (valid sign-in) → signed in → (sign-out or session end) → signed out. Reset: signed out or in → (recovery link) → signed in with marker → (new password) → signed in, marker cleared, other sessions ended.
