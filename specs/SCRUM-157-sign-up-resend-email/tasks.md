# Tasks: resending the sign-up email

## Phase 1: User Story 1 - verified account is told by email (P1)

- [X] T001 [US1] Add `verifiedEmail(email)` in `apps/web/src/lib/auth-server/db.ts`
- [X] T002 [US1] Add the closing-line parameter and `sendAlreadyVerifiedMail` in `apps/web/src/lib/auth-server/mail.ts`, with a test in `apps/web/tests/mail.test.ts`
- [X] T003 [US1] Use them in `resendVerification` (limits, 500 ms floor, failure report) in `apps/web/src/app/sign-up/actions.ts`
- [X] T004 [US1] Tests in `apps/web/tests/sign-up-actions.test.ts`: verified, failed send, floor, limits

## Phase 2: User Story 2 - other addresses unchanged (P2)

- [X] T005 [US2] Tests for unverified and unknown addresses in `apps/web/tests/sign-up-actions.test.ts`
- [X] T006 [US2] Database test of `verifiedEmail` (unknown, unverified, verified, capitals) in `apps/web/tests/sign-in-database.test.ts`

## Polish

- [X] T007 Note the behaviour in `apps/web/CLAUDE.md`; run lint, type check, tests and `npm run test:accounts`
