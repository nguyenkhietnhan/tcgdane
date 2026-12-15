# Tasks: Guard the return-to cookie delete in sign-up and sign-in

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Phase 1: User Story 1 - sign-up survives a cookie failure (P1)

- [X] T001 [US1] In `apps/web/src/app/sign-up/actions.ts`, move the `cookies()` call and the `set`/`delete` of `RETURN_COOKIE` into their own `try/catch`; in the catch call `Sentry.captureException(new Error("sign-up return cookie failed"), { extra: { name } })` with the error name only, then fall through to `return { status: "check-email", email }`
- [X] T002 [US1] In `apps/web/tests/sign-up-actions.test.ts`, add cases: `cookies()` rejects, and `set`/`delete` throws; each returns the check-email state and calls Sentry once; assert the Sentry arguments (serialized) contain no email, password or error message; also assert the working-store behaviour is unchanged (set with a valid `next`, delete without)

## Phase 2: User Story 2 - sign-in survives a cookie failure (P2)

- [X] T003 [US2] In `apps/web/src/app/sign-in/actions.ts`, wrap `(await cookies()).delete(RETURN_COOKIE)` in `try/catch` that reports `new Error("sign-in return cookie failed")` with the error name only; keep `redirect(...)` after it, outside any `try`
- [X] T004 [US2] In `apps/web/tests/sign-in-actions.test.ts`, add cases: `cookies()` rejects and `delete` throws; each still ends with the redirect (`/portfolio`, and the `next` path) and one Sentry call with no email, password or error message; assert a working store gives no Sentry call; assert a wrong password and an unverified account never use the cookie store

## Phase 3: Polish

- [X] T005 Run `npm run lint`, `npm run typecheck`, `npm test` and fix what they report
