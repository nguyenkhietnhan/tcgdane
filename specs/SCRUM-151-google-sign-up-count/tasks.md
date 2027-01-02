# Tasks: Count Google sign-ups

- [x] T001 Marker functions and their tests in `apps/web/src/lib/analytics/sign-up-marker.ts` and `apps/web/tests/analytics/sign-up-marker.test.ts`
- [x] T002 [US1] Pass `newUserCallbackURL` in `apps/web/src/app/sign-in/actions.ts` and cover it in `apps/web/tests/sign-in-actions.test.ts`
- [x] T003 [US1] Record and remove the marker in `apps/web/src/components/analytics/Analytics.tsx`
- [x] T004 Update `apps/web/CLAUDE.md` where it describes analytics
- [x] T005 Run lint, typecheck and tests

## Review fixes (round 1)

- [x] T006 Remove the marker after the router watches the history, so it is not written back
- [x] T007 Drop a marker that came with the wanted path
