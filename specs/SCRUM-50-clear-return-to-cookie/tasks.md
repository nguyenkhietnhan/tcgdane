# Tasks: Clear the return-to cookie when sign-up or sign-in has no return path

**Input**: `specs/SCRUM-50-clear-return-to-cookie/` (spec.md, plan.md, research.md, quickstart.md). Tests are requested by the ticket.

## Phase 1: Setup

No setup needed (existing app, no new dependencies).

## Phase 2: Foundational

None.

## Phase 3: User Story 1 - Sign-up without a return path (P1)

**Goal**: A successful sign-up without a valid `next` removes an existing `return-to` cookie; valid `next` still sets it; failures leave it.

**Independent test**: `npm test -- tests/sign-up-actions.test.ts`

- [x] T001 [US1] In `apps/web/src/app/sign-up/actions.ts`, add an `else` to `if (next)` that calls `(await cookies()).delete(RETURN_COOKIE)`
- [x] T002 [US1] In `apps/web/tests/sign-up-actions.test.ts`, add tests: no `next` deletes the cookie; an invalid `next` (for example `https://example.com`) deletes it; a valid `next` still sets it and does not delete; a failed sign-up (validation error, duplicate email, provider error) neither sets nor deletes (extend the existing `next/headers` mock with `delete` if missing)

## Phase 4: User Story 2 - Successful sign-in (P1)

**Goal**: A successful sign-in removes an existing `return-to` cookie before redirecting; failed or unverified sign-in keeps it.

**Independent test**: `npm test -- tests/sign-in-actions.test.ts`

- [x] T003 [US2] In `apps/web/src/app/sign-in/actions.ts`, after the successful `signInWithPassword` (outside the `catch`), call `(await cookies()).delete(RETURN_COOKIE)` before the `redirect(...)`; import `cookies` from `next/headers` and `RETURN_COOKIE` from `@/lib/return-path`
- [x] T004 [US2] In `apps/web/tests/sign-in-actions.test.ts`, add a `next/headers` `cookies()` mock with `delete`; add tests: success deletes `return-to` and still redirects (default and with a valid `next`); wrong password, unverified account and unexpected failure do not delete

## Phase 5: Polish

- [x] T005 Run `npm run lint`, `npm run typecheck`, `npm test` from the repository root and confirm `tests/confirm-route.test.ts` is still green

## Dependencies

T001 → T002; T003 → T004; T005 last. US1 and US2 are independent and can run in parallel (different files).

## Implementation strategy

Implement US1, then US2, then run the full checks. MVP is both stories (each is one line plus tests).
