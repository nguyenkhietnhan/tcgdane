---

description: "Task list for SCRUM-19 sign-in, sign-out, password reset"
---

# Tasks: Sign-in, sign-out, password reset

**Input**: Design documents from `/specs/SCRUM-19-sign-in-sign-out-password-reset/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/sign-in.md

**Tests**: included (Vitest, no DOM; components use `renderToStaticMarkup`, actions and routes use a mocked Supabase client). Playwright specs come later from `planning/testcases/SCRUM-19_TestCases.md`.

Read `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md`, `app/getting-started/mutating-data.md` and `guides/forms.md` before writing the proxy, forms and actions (see `AGENTS.md`). Paths are from `apps/web/` unless they start with `supabase/` or `specs/`.

## Phase 1: Setup

- [x] T001 [P] Add `supabase/templates/recovery.html` (link `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`) and register it in `supabase/config.jsonc` under `auth.email.template.recovery`, with `auth.email.otp_expiry` 3600 (research.md R5)
- [x] T002 [P] Extend `src/lib/auth.ts` with sign-in and reset messages (`invalidCredentials`, `emailNotConfirmed`, `resetSent`), `validateSignIn(email, password)` and error mapping for `invalid_credentials`, `email_not_confirmed` (research.md R4, R8)

## Phase 2: Foundational (blocks all stories)

- [x] T003 Create `src/lib/supabase/proxy.ts`: `updateSession(request)` builds a Supabase server client on the request, calls `getUser()`, copies refreshed cookies to the response and returns `{ response, user }` (research.md R1)
- [x] T004 Create `src/proxy.ts`: call `updateSession`, redirect a signed-in visitor on `/sign-in` or `/forgot-password` to `/portfolio`; matcher skips `_next/static`, `_next/image`, the favicon and image files (research.md R1, R3; contracts/sign-in.md)
- [x] T005 [P] Tests in `tests/auth-sign-in.test.ts` for T002 (messages, validation, error mapping) and `tests/proxy.test.ts` for the redirect rule in T004 with a mocked `updateSession`

**Checkpoint**: sessions refresh on every request.

## Phase 3: User Story 1 - Sign in (Priority: P1)

**Goal**: a verified user signs in and lands on `/portfolio`.

**Independent Test**: spec.md US1 scenarios 1-7.

- [x] T006 [US1] Create `src/app/sign-in/state.ts` (`SignInState`: idle, error with field errors, message and email, unverified with email)
- [x] T007 [US1] Create `src/app/sign-in/actions.ts` with `signIn`: validate, `signInWithPassword`, map `invalid_credentials` to one message, `email_not_confirmed` to the unverified state, other errors to the retryable message with a Sentry report that holds no email or provider text, success `redirect("/portfolio")` (contracts/sign-in.md)
- [x] T008 [US1] Create `src/app/sign-in/SignInForm.tsx` (fields, field errors, kept email, "Forgot password" link, unverified state reusing `resendVerification` from `src/app/sign-up/actions.ts` and the `CheckEmail`-style resend button) and `src/app/sign-in/page.tsx` with metadata and `sign-in.module.css` (reuse the sign-up styles)
- [x] T009 [P] [US1] Tests `tests/sign-in-actions.test.ts` (success redirect, wrong password, unknown email give the same message, unverified, network failure, no email in Sentry extra) and `tests/sign-in-form.test.tsx` (`renderToStaticMarkup`: fields, errors, unverified state)
- [x] T010 [US1] Update `src/components/shell/AccountMenu.tsx` and `TopBar.tsx`: signed-out menu links "Sign in" to `/sign-in` and keeps "Sign up"; remove "Sign in is coming soon" (spec FR-008). Update `tests/` that assert the old text.

**Checkpoint**: sign-in works end to end.

## Phase 4: User Story 2 - Stay signed in (Priority: P1)

**Goal**: the user stays signed in across reloads and the top bar shows the account.

**Independent Test**: spec.md US2 scenarios 1-3.

- [x] T011 [US2] In `src/components/shell/TopBar.tsx` add an async server component `AccountSlot` that reads the user with `createClient().auth.getUser()` inside `<Suspense>` (signed-out fallback) and passes `email` to `AccountMenu` (research.md R2)
- [x] T012 [US2] Update `src/components/shell/AccountMenu.tsx` to take an optional `email`: show it and a sign-out form when signed in
- [x] T013 [P] [US2] Tests `tests/account-menu.test.tsx`: signed-out and signed-in markup; `tests/supabase-proxy.test.ts`: refreshed cookies are copied to the response and an invalid session counts as signed out without an error

## Phase 5: User Story 3 - Sign out (Priority: P2)

**Goal**: the user ends the session from the account menu.

**Independent Test**: spec.md US3 scenarios 1-2.

- [x] T014 [US3] Add `signOut` to `src/app/sign-in/actions.ts`: `auth.signOut()` then `redirect("/")`; wire the account menu form to it (T012)
- [x] T015 [P] [US3] Test in `tests/sign-in-actions.test.ts`: sign-out calls `signOut` and redirects to `/`
- [x] T016 [US3] Make the portfolio page not show private data to a signed-out user: confirm `src/app/portfolio/page.tsx` has no user data (placeholder) and note in `apps/web/CLAUDE.md` that later private pages must check the user

## Phase 6: User Story 4 - Reset a forgotten password (Priority: P1)

**Goal**: request a link, open it, set a new password.

**Independent Test**: spec.md US4 scenarios 1-7.

- [x] T017 [US4] Create `src/app/forgot-password/actions.ts` with `requestReset`: validate the email, `resetPasswordForEmail`, always the neutral message, rate-limit errors give the wait message, other failures a retryable message with a Sentry report without the email (research.md R8)
- [x] T018 [US4] Create `src/app/forgot-password/page.tsx` and `ForgotPasswordForm.tsx` (email field, neutral message, wait message, `?error=link` shows the expired-link message behind Suspense as in `sign-up/page.tsx`)
- [x] T019 [US4] Extend `src/app/auth/confirm/route.ts`: accept type `recovery`; on success set the `pw-reset` httpOnly cookie (path `/`, max age 3600, sameSite lax, secure in production) and redirect to `/reset-password`; on failure redirect to `/forgot-password?error=link` (data-model.md Reset marker; research.md R5, R6)
- [x] T020 [US4] Create `src/app/reset-password/actions.ts` with `setNewPassword`: require the session and the `pw-reset` cookie, validate the 8-character rule, `updateUser({ password })`, `signOut({ scope: "others" })`, clear the cookie, `redirect("/portfolio")`; weak password keeps the cookie (research.md R7)
- [x] T021 [US4] Create `src/app/reset-password/page.tsx` and `ResetPasswordForm.tsx`: without session or cookie redirect to `/forgot-password?error=link`; one password field with the sign-up hint
- [x] T022 [P] [US4] Tests: `tests/forgot-password-actions.test.ts`, `tests/confirm-route.test.ts` (recovery success sets the cookie and redirects, bad token redirects with `error=link`, the A-01 types still work), `tests/reset-password-actions.test.ts` (no cookie refused, weak password keeps the cookie, success ends other sessions and clears the cookie), `tests/reset-forms.test.tsx`

## Phase 7: Polish & cross-cutting

- [x] T023 [P] Update `apps/web/CLAUDE.md` (new pages, `proxy.ts`, `recovery` template, `pw-reset` cookie) and the root `CLAUDE.md` repository-state line (sign-in now built)
- [x] T024 [P] Confirm `.env.example` needs no new names; update `supabase/README.md` with the hosted steps: recovery template, one-hour link lifetime, site URL (manual, owner)
- [x] T025 Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` from the root and fix what they report
- [x] T026 Walk through `quickstart.md` as far as local tooling allows; list the manual hosted steps for the pull request

## Dependencies

- Phase 1 and Phase 2 before the stories; T003 before T004; T002 before T007 and T017.
- US1 (T006-T010) first. US2 (T011-T013) needs T010's menu change. US3 (T014-T016) needs T012. US4 (T017-T022) needs only Phase 2 and can run beside US2 and US3.
- Polish last.

## Parallel examples

- T001 and T002 together. T005, T009, T013 and T015 (tests in separate files) alongside the code of the next task. US4 beside US2 and US3.

## Implementation strategy

MVP is US1 plus US2 (sign in and stay signed in), then US4 (reset), then US3 (sign-out) is small and can ship with US2. Commit after each phase.
