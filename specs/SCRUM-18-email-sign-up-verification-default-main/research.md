# Research: SCRUM-18

## R1. Auth library
- **Decision**: `@supabase/ssr` with `@supabase/supabase-js`, server-side cookie client.
- **Rationale**: the planned stack; cookies are set by the server, so Server Actions and the route handler can start a session. Next's own guide (`authentication.md`) allows any session library.
- **Alternatives**: iron-session with custom accounts (more code, no email flow); Auth.js (not the planned stack).

## R2. Where verification happens
- **Decision**: a route handler `/auth/confirm` taking `token_hash` and `type`, calling `verifyOtp`, then redirecting. The email template links to it.
- **Rationale**: works when the link is opened in another browser than the sign-up one (the PKCE code flow needs the same browser). A handler can set cookies and redirect.
- **Alternatives**: the default code exchange (breaks across devices); a client page (cookies and errors harder to control).

## R3. Duplicate email
- **Decision**: after `signUp`, an empty `identities` list on the returned user means the email already belongs to a verified account; show "already in use". An existing unverified account gets a new email and is treated as success.
- **Rationale**: with confirmations on, Supabase hides duplicates and returns no error. The ticket asks for the error (section 9).
- **Alternatives**: lookup in a public table (leaks more, needs service role); show nothing (fails the ticket).

## R4. Unverified users cannot save
- **Decision**: a stable security-definer function `public.is_verified()` reads `email_confirmed_at` from `auth.users` for `auth.uid()`; write policies on portfolio, holding, watch and profile call it. Reads stay own-rows.
- **Rationale**: enforced in the database whatever the UI does (spec FR-003). JWT claims do not carry the confirmation time.
- **Alternatives**: UI checks only (bypassable); an `unverified` role (extra moving part).

## R5. Default Main
- **Decision**: `after insert` trigger on `auth.users`, a security-definer function with an empty search path inserting the profile and "Main".
- **Rationale**: same transaction as the account, so no half-created account (FR-005); cannot be skipped by a client.
- **Alternatives**: create on first sign-in (can be missed, races); in the sign-up action (not atomic with account creation).

## R6. Password and resend rules
- **Decision**: minimum 8 characters in `supabase/config.jsonc` (`minimum_password_length`) and in the form; resend limited to 60 seconds by the auth setting `max_frequency` plus a countdown in the form; the server error is mapped to a message.
- **Rationale**: the limit holds even if the form is bypassed.

## R7. Manual (owner) steps on the hosted project
Turn on email confirmation; set minimum password length 8 and email frequency 60 seconds; set the site URL and redirect URLs for production and previews; change the confirmation email link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`; apply the migration; set the two public variables in Vercel. The built-in email sender has a low hourly limit on the free plan (general knowledge, not verified); custom SMTP would be a separate decision.

## R8. Existing database tests
The trigger creates a profile and "Main" for every `auth.users` row, and writes now need a verified email. Existing pgTAP tests insert profiles and portfolios by hand for unverified users, so they are updated: insert users with `email_confirmed_at` set and drop the manual profile and Main rows (or use the ones the trigger made).
