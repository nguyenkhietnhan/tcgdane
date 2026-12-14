# Tasks: Guest browsing with sign-in prompt

**Input**: `specs/SCRUM-20-guest-browsing-sign-in-prompt/` (plan.md, spec.md, research.md, contracts/return-path.md). No database change, so `data-model.md` has no constrained fields to cite beyond the return path rules in the contract. Paths are from the repository root.

## Phase 1: Foundational (blocks all stories)

- [x] T001 Create `apps/web/src/lib/return-path.ts` with `safeReturnPath`, `withReturnPath`, `RETURN_COOKIE` and `RETURN_COOKIE_MAX_AGE_SECONDS` per `contracts/return-path.md` and the return path rules in `data-model.md`.
- [x] T002 [P] Add Vitest tests in `apps/web/tests/return-path.test.ts`: valid paths, `//x`, `https://x`, backslash, no leading slash, empty, over 200 characters, control characters, link building and encoding.
- [x] T003 Create `apps/web/src/components/auth/SignInPrompt.tsx`: page-level prompt with a heading, a Sign in link and a Sign up link, both built with `withReturnPath`; add `apps/web/tests/sign-in-prompt.test.tsx` (`renderToStaticMarkup`) checking both links carry the path.

## Phase 2: User Story 1 - Browse without an account (P1)

**Independent test**: signed out, `/`, `/explore`, `/sets` and search load with no sign-in redirect.

- [x] T004 [US1] Check `apps/web/src/proxy.ts`, the pages `apps/web/src/app/{page,explore,sets}` and the search route for any sign-in requirement; confirm none, and add a Vitest test in `apps/web/tests/proxy.test.ts` that the proxy only redirects signed-in users on `SIGNED_OUT_ONLY` pages and leaves signed-out requests alone.

## Phase 3: User Story 2 - Sign-in prompt (P1)

**Independent test**: signed out, `/portfolio` shows the prompt; signed in, it does not.

- [x] T005 [US2] In `apps/web/src/app/portfolio/page.tsx` read the user on the server with `createClient()` from `apps/web/src/lib/supabase/server.ts` behind Suspense; render `SignInPrompt returnTo="/portfolio"` when there is none, else the existing empty state. Treat a Supabase error as signed out.
- [x] T006 [US2] Update `apps/web/CLAUDE.md` with the prompt and the guard pattern for later add and watch actions.

## Phase 4: User Story 3 - Return to where the visitor was (P1)

**Independent test**: portfolio prompt, Sign in, sign in, land on `/portfolio`; invalid paths land on the default.

- [x] T007 [US3] `apps/web/src/app/sign-in/page.tsx` and `SignInForm.tsx`: read `next` with `safeReturnPath`, send it as a hidden field, keep it on the forgot-password and sign-up links. `apps/web/src/app/sign-in/actions.ts`: after success redirect to the valid `next`, else `/portfolio`.
- [x] T008 [P] [US3] `apps/web/src/app/sign-up/page.tsx`, `SignUpForm.tsx`, `actions.ts`: carry `next` (hidden field, link to sign-in), and on success set the `return-to` cookie (httpOnly, SameSite=Lax, 3600 seconds, secure in production) when the path is valid.
- [x] T009 [P] [US3] `apps/web/src/app/forgot-password/page.tsx` and `ForgotPasswordForm.tsx`: keep `next` on the back-to-sign-in links.
- [x] T010 [US3] `apps/web/src/app/auth/confirm/route.ts`: for type `signup` or `email`, read the `return-to` cookie, validate it, clear it and redirect there, else `/?verified=1`. Recovery unchanged. Update the comment about fixed targets.
- [x] T011 [US3] `apps/web/src/proxy.ts`: a signed-in user on `/sign-in` with a valid `next` goes to it; otherwise unchanged. Extend `apps/web/tests/proxy.test.ts`.
- [x] T012 [US3] Add Vitest tests for the sign-in action redirect and the confirm route cookie handling (valid, invalid, missing cookie) in `apps/web/tests/`.

## Phase 5: Polish

- [x] T013 Run `npm run lint`, `npm run typecheck`, `npm test` from the root and fix findings.
- [x] T014 [P] Update the A-03 line in `README.md` or the sprint plan only if a stated fact changed (no change expected).

## Dependencies

T001 → T002, T003 → T005; T001 → T007 to T011. T004 is independent. Story order: US1, US2, US3. MVP: T001 to T005 plus T007.
