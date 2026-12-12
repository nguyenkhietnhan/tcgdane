---

description: "Task list for SCRUM-18 email sign-up, verification, default Main"
---

# Tasks: Email sign-up, verification, default Main

**Input**: Design documents from `/specs/SCRUM-18-email-sign-up-verification-default-main/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/sign-up.md

**Tests**: included. Vitest has no DOM, so components use `renderToStaticMarkup`. Database tests are pgTAP and run in the `database` CI job (no Docker locally).

Read `node_modules/next/dist/docs/app/getting-started/mutating-data.md`, `route-handlers.md` and `guides/forms.md` before writing the form, actions and route (see `AGENTS.md`).

## Phase 1: Setup

- [x] T001 Add `@supabase/supabase-js` and `@supabase/ssr` with `npm install` and commit `package.json` and `package-lock.json`
- [x] T002 [P] Update `supabase/config.jsonc`: `auth.minimum_password_length` 8, `auth.email.enable_confirmations` true, `auth.email.max_frequency` "1m0s", site URL and redirect URLs for `http://127.0.0.1:3000`, and the confirmation email template link `/auth/confirm?token_hash={{ .TokenHash }}&type=email` (research.md R2, R6)
- [x] T003 [P] Update `.env.example`: drop "The app does not read them yet" from the Supabase note and keep names only

## Phase 2: Foundational (blocks all stories)

- [x] T004 [P] Create `src/lib/auth.ts`: pure helpers for the email check, the 8-character password rule, and the mapping from Supabase error codes to the messages in `contracts/sign-up.md`
- [x] T005 [P] Create `src/lib/supabase/env.ts`: read and check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, throwing a clear error when missing
- [x] T006 Create `src/lib/supabase/server.ts`: server client using `@supabase/ssr` and Next `cookies()`, reading variables through `env.ts`
- [x] T007 [P] Write `tests/auth.test.ts` (rules and error mapping) and `tests/supabase-env.test.ts` (missing and present variables)

**Checkpoint**: helpers and client exist; stories can start.

## Phase 3: User Story 1 - Create an account (P1)

**Goal**: sign-up form with errors and "check your email" state.

**Independent Test**: tests below pass; with Supabase available, quickstart steps 2 to 4.

- [x] T008 [US1] Create `src/app/sign-up/actions.ts` with the `signUp` server action per `contracts/sign-up.md`: validate with `src/lib/auth.ts`, call Supabase `signUp`, treat an empty `identities` list as "already in use" (research.md R3), map errors, report unexpected errors with `Sentry.captureException` without the email or password
- [x] T009 [US1] Create `src/app/sign-up/SignUpForm.tsx` (client, `useActionState`): email and password fields, field and form errors, kept email on failure, "check your email" state
- [x] T010 [US1] Create `src/app/sign-up/page.tsx` with metadata from `src/lib/site.ts`, a link text explaining the account, and the form
- [x] T011 [P] [US1] Write `tests/sign-up-form.test.tsx` using `renderToStaticMarkup` for the initial, error and check-your-email states

## Phase 4: User Story 2 - Verify the email address (P1)

**Goal**: the link verifies, signs in and lands on the home page; expired links and resend work.

**Independent Test**: quickstart steps 5 and 6.

- [x] T012 [US2] Create `src/app/auth/confirm/route.ts`: GET with `token_hash` and `type`, `verifyOtp`, redirect to `/?verified=1` on success and `/sign-up?error=link` on failure (research.md R2)
- [x] T013 [US2] Add `resendVerification` to `src/app/sign-up/actions.ts`, mapping the rate-limit error to `retryAfterSeconds` (research.md R6)
- [x] T014 [US2] Add the resend button with a 60-second countdown to `src/app/sign-up/SignUpForm.tsx`, and the expired-or-used-link message when `error=link`
- [x] T015 [US2] Show a confirmation message on `src/app/page.tsx` when `verified=1` (a small component behind `Suspense`, as `searchParams` is request data under `cacheComponents`)
- [x] T016 [P] [US2] Write `tests/confirm-route.test.ts` (success, failure redirects, missing parameters) and extend `tests/sign-up-form.test.tsx` for the resend and link-error states

## Phase 5: User Story 3 - Unverified users cannot save data (P1)

**Goal**: the database refuses writes from unverified users.

**Independent Test**: pgTAP `supabase/tests/database/verified_writes.test.sql` passes.

- [x] T017 [US3] Create the migration with `npx supabase migration new sign_up_main_and_verified_writes`: add `public.is_verified()` reading `auth.users.email_confirmed_at` (data-model.md), revoke execute from public and anon, grant to authenticated; replace the "for all" policies on `public.profile`, `public.portfolio`, `public.holding` and `public.watch` by select (own rows) and write (own rows and verified) policies. Keep the access rules from `access_coverage.test.sql`
- [x] T018 [US3] Write `supabase/tests/database/verified_writes.test.sql`: unverified user's insert, update and delete on each of the four tables are refused; the same succeed once verified; selects of own rows work; another user's rows stay untouched
- [x] T019 [US3] Update existing tests `isolation.test.sql`, `holdings.test.sql`, `deletion.test.sql`, `catalog.test.sql` where needed: create test users with `email_confirmed_at` set, and use the profile and "Main" made by the trigger instead of inserting them (research.md R8)

## Phase 6: User Story 4 - A default portfolio "Main" exists (P1)

**Goal**: each new account gets one profile and one "Main".

**Independent Test**: pgTAP `supabase/tests/database/signup_main.test.sql` passes.

- [x] T020 [US4] In the same migration file as T017, add `public.handle_new_user()` (security definer, empty search path) inserting `public.profile` (`plan` free, `currency` USD per data-model.md `profile.plan` and `profile.currency`) and `public.portfolio` (`name` "Main", data-model.md `portfolio.name`), the `on_auth_user_created` trigger on `auth.users`, and revoke execute from public, anon and authenticated
- [x] T021 [US4] Write `supabase/tests/database/signup_main.test.sql`: one profile and exactly one "Main" per new user; a failing insert in the trigger rolls back the account; the function is not callable by `anon` or `authenticated`

## Phase 7: User Story 5 - Reach sign-up from the shell (P2)

**Goal**: signed-out visitors can find sign-up.

**Independent Test**: `tests/shell.test.tsx` (or the existing shell test) passes.

- [x] T022 [US5] Replace the disabled "Sign in" button in `src/components/shell/AccountMenu.tsx` with a link "Sign up" to `/sign-up`; keep sign-in unavailable text for A-02, and check `src/components/shell/MobileMenu.tsx` shows the same
- [x] T023 [P] [US5] Update or add the shell test in `tests/` (find the existing one with `Grep` for `AccountMenu`) to check the link

## Phase 8: Polish and cross-cutting

- [x] T024 [P] Update `CLAUDE.md` (auth now exists: sign-up, trigger, verified writes, config) and `README.md` (status line) to match, and keep `.specify` unchanged
- [x] T025 [P] Add a "Manual steps" note to `specs/SCRUM-18-email-sign-up-verification-default-main/quickstart.md` only if the owner steps in research.md R7 changed during build
- [x] T026 Run `npm run lint`, `npm run typecheck`, `npm test`; the database commands only if Docker is available
- [ ] T027 **Manual (owner)**: apply the hosted-project settings and the migration from research.md R7, set the two public variables in Vercel, and run the end-to-end steps of `quickstart.md` on the preview

## Dependencies

- Phase 1 and 2 first. T006 needs T001 and T005.
- US1 needs Phase 2. US2 needs US1 (shared form and actions file). US3 and US4 share one migration file (T017 then T020), and are independent of US1 and US2. T019 needs T017 and T020. US5 needs only the page from T010.
- Order: 1, 2, then US1, US2 and the database stories in parallel, then US5, then polish.

## Parallel examples

- T002, T003, T004, T005 in parallel.
- T011 with T012; T018 with T021 after the migration.

## Implementation strategy

MVP is US1, US2 and US4 together with US3: without the database stories the account saves nothing, and without verification the form is incomplete. Deliver Phase 1 to 6, then the shell link, then polish. T027 stays unticked as a manual task.

## Phase 9: Convergence

- [x] T028 Show an email field and a "Send a new link" button on `/sign-up?error=link` in `src/app/sign-up/SignUpForm.tsx`, calling `resendVerification` and reusing the countdown, per FR-009 and US2/AC2 (partial)
- [x] T029 Add `tests/sign-up-actions.test.ts` for `signUp` and `resendVerification` with a mocked server client: success, weak password, malformed email, duplicate via empty `identities`, provider error, thrown error (no email or password in the Sentry report), and rate-limit wait, per FR-006, FR-007, FR-012 (partial)
- [x] T030 Export `CheckEmail` from `src/app/sign-up/SignUpForm.tsx` and test its initial markup (disabled button with countdown) in `tests/sign-up-form.test.tsx`, per US2/AC3 (partial)
