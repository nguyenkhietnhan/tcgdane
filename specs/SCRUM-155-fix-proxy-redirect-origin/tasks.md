# Tasks: Redirects use the site's public address

## Phase 1: Email links (US1, US2)

- [X] T001 [US1] Add failing tests in `apps/web/tests/confirm-route.test.ts`: request URL `http://0.0.0.0:3000`, public `APP_URL`, full redirect address for verified (saved path and none), reset, and both failed cases
- [X] T002 [US1] Build all redirect targets on `appUrl()` in `apps/web/src/app/auth/confirm/route.ts`

## Phase 2: Sign-in pages (US3)

- [X] T003 [P] [US3] Add a failing full-address test in `apps/web/tests/proxy.test.ts` with request URL `http://0.0.0.0:3000`
- [X] T004 [US3] Build the signed-in redirect on `appUrl()` in `apps/web/src/proxy.ts`

## Phase 3: Checks

- [X] T005 Run `npm run lint`, `npm run typecheck`, `npm test`
