# Tasks: SCRUM-126

- [X] T001 Migration, login grant, pgTAP (`db/`)
- [X] T002 `lib/auth-server/` config, instance, mail, limits, session user
- [X] T003 Error mapping in `lib/auth.ts`
- [X] T004 [US1] sign-up and resend actions, `/auth/confirm`
- [X] T005 [US2] sign-in, sign-out actions, `proxy.ts`
- [X] T006 [US3] forgot and reset actions and page, "Password changed"
- [X] T007 [US4] Google action, button, callback route
- [X] T008 Session readers: top bar, currency, card page, portfolio pages
- [X] T009 Vitest for the above
- [X] T010 Docs (`CLAUDE.md`, `apps/web/CLAUDE.md`, `README.md`, `.env.example`)
- [X] T011 Real run against the local database and inbox; lint, typecheck, test, db:test, build

## Review fixes (round 1)

- [X] T012 Google failure message with its own marker
- [X] T013 Sign-in limit: proxy's address entry, per-email cap, count before checking
- [X] T014 Per-client and total limit on sign-up, resend and reset
- [X] T015 Report a failed verification email at sign-up
- [X] T016 No localhost links in production

## Review fixes (round 2)

- [X] T017 The per-email cap cannot lock the owner out
- [X] T018 The total email limit counts only messages sent
