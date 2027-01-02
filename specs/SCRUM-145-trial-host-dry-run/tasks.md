# Tasks: Trial host dry run

## US2: Mail through a real service (P1)

- [X] T001 [US2] Write failing tests in `apps/web/tests/mail.test.ts`; add the three names to `apps/web/tests/local-env.test.ts`
- [X] T002 [US2] Add `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` in `apps/web/src/lib/auth-server/mail.ts`
- [X] T003 [P] [US2] List the names in `apps/web/.env.example` and note them in `apps/web/CLAUDE.md`

## US1: Step list (P1)

- [X] T004 [US1] Check that a root `npm ci`, `npm run build` and `npm start` work on a clean checkout with no `.env.local`; fix what stops it
- [X] T005 [US1] Write `planning/vibehost-dry-run-steps.md`
- [X] T006 [US1] Try the list's data steps on a throwaway local database and compare row counts

## US3: Record (P2)

- [X] T007 [US3] Record answers and decisions in `planning/vibehost-migration-plan.md`
- [X] T008 [P] [US3] Confirm N6, N7, N11 in `planning/tcgdane-prd-v3.md`

## Review fixes (round 1)

- [X] T012 Send the reset mail after the response (`apps/web/src/lib/auth-server/auth.ts`)
- [X] T013 Set SMTP timeouts, refuse a password without a user, report the error code (`apps/web/src/lib/auth-server/mail.ts`, `apps/web/tests/mail.test.ts`)

## Manual (owner, after the merge into `dev`)

- [ ] T009 Create the Resend account and API key
- [ ] T010 Follow `planning/vibehost-dry-run-steps.md` on the host and send back the report items
- [ ] T011 Record Q3, Q6, Node 24 and the prices in the plan file from that report
