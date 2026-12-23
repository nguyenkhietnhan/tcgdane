# Tasks: Account deletion

- [X] T001 [US1] pgTAP `db/tests/account_deletion.test.sql`: delete as `app_auth`; every row of A gone, B's collection and sign-in rows unchanged
- [X] T002 [US1] `deleteAccount(userId)` in `apps/web/src/lib/auth-server/db.ts`
- [X] T003 [US1] Action and state in `apps/web/src/app/account/`, with `apps/web/tests/account-actions.test.ts`
- [X] T004 [US1] Page and form in `apps/web/src/app/account/`
- [X] T005 [US1] "Delete account" link in `apps/web/src/components/shell/AccountMenu.tsx`, with its test
- [X] T006 [US1] "Your account was deleted" notice in `apps/web/src/app/page.tsx`
- [X] T007 Describe account deletion in `apps/web/CLAUDE.md`
- [X] T008 `npm run lint`, `typecheck`, `test`, `build`, `db:test`
