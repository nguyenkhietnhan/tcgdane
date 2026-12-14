# Research: Guest browsing with sign-in prompt

## Decision 1: carry the path in a `next` query parameter

Rationale: the agreed form is `/sign-in?next=<path>` (analysis section 9). Survives reloads, needs no storage. Alternatives: a cookie for every step (hidden state, harder to test); referrer (unreliable).

## Decision 2: validate on every read

A path is valid if it starts with a single `/`, not `//`, has no backslash, no control characters, is at most 200 characters, and parses as a relative URL against a dummy origin with the same origin. Otherwise it is ignored. Alternatives: an allow-list of pages (breaks future item pages).

## Decision 3: the email link carries nothing; a cookie does

The verification email text is in the hosted Supabase project and cannot change here. At sign-up the validated path goes in an httpOnly, SameSite=Lax cookie `return-to` (one hour, like `pw-reset`). `/auth/confirm` reads it, validates again, clears it and redirects. Another browser has no cookie and gets the default `/?verified=1`. Alternative: `emailRedirectTo` with the path (needs template and redirect-URL setup by hand).

## Decision 4: guard in the page, not the proxy

`CLAUDE.md` says the proxy does not block pages; each private page checks the user. `/portfolio` reads the user on the server (behind Suspense) and renders `SignInPrompt` when there is none.

## Decision 5: signed-in user on `/sign-in?next=`

The proxy already redirects to `/portfolio`; it now redirects to the validated `next` if present.
