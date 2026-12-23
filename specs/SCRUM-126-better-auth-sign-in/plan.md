# Implementation Plan: SCRUM-126

**Stack**: Next.js 16 (server actions, `proxy.ts`), Better Auth 1.7, nodemailer, `pg`, PostgreSQL 16, Vitest, pgTAP. New dependencies are free.

## Constitution check
Row-level security and explicit grants on every new table; no secrets committed; no money code touched; data minimised (no IP or browser name). Pass.

## Design
- `db/migrations/20261223000000_auth.sql`: role `app_auth` (nologin); tables `session`, `account`, `verification` (uuid ids, snake_case); revoke all, grants to `app_auth` and `service_role`, row-level security, policies. `app_auth` also gets read and write on `app_user` with its own policy. Grant to the login in `db/local/app_login.sql`.
- `apps/web/src/lib/auth-server/`: `config.ts` (env: `DATABASE_URL`, `AUTH_URL`/`APP_URL`, `BETTER_AUTH_SECRET`, `MAIL_HOST`/`MAIL_PORT`, `GOOGLE_*`), `auth.ts` (lazy instance; pool with `-c role=app_auth`; `generateId: "uuid"`; `requireEmailVerification`; `revokeSessionsOnPasswordReset`; `onPasswordReset` marks verified; session hook blanks IP and user agent; `nextCookies()`; Google only when configured, `mapProfileToUser` removes the unproven password and sessions of an unverified account), `mail.ts`, `limits.ts`, `session.ts` (`getSessionUser()`: user or null, throws on a service failure).
- Links in emails point to `/auth/confirm?token=…&type=signup|recovery`. Signup calls `verifyEmail`; no session cookie back means a used or bad link. Recovery stores the token in the `pw-reset` cookie; the action calls `resetPassword` with it.
- Better Auth answers a duplicate sign-up with a fake success, so the action looks the email up first.
- `app/api/auth/[...all]/route.ts`: GET of `callback/google` only, 404 otherwise.
- `proxy.ts`: with a session cookie, `getSession` with returned headers to refresh cookies; errors count as signed out.
- Session readers (top bar, currency, card page, portfolio pages) use `getSessionUser()`. Portfolio data code and actions stay as they are for SCRUM-125.
- `lib/supabase/proxy.ts` is deleted; `lib/supabase/server.ts` stays for SCRUM-125 and SCRUM-128.

## Verification
Vitest with the library mocked at `lib/auth-server`; pgTAP for the tables and role; a real run of the flows against the local database and Mailpit.
