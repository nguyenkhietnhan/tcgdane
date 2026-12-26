# Tasks: code parts for the switch

## User Story 1 - Analytics

- [X] T001 [US1] Tests for the sender (fields sent, nothing when unset or blank, failures ignored) in apps/web/tests/analytics/umami.test.ts
- [X] T002 [US1] Sender in apps/web/src/lib/analytics/umami.ts
- [X] T003 [US1] Install it in apps/web/src/components/analytics/Analytics.tsx
- [X] T004 [US1] Name Umami in apps/web/src/app/privacy/page.tsx and planning/legal/legal-text-draft.md

## User Story 2 - Visitor address

- [X] T005 [US2] Tests in apps/web/tests/auth-server.test.ts
- [X] T006 [US2] `clientAddress` in apps/web/src/lib/auth-server/limits.ts

## User Story 3 - Error label

- [X] T007 [US3] `APP_ENV` in apps/web/next.config.ts

## User Story 4 - Owner steps and docs

- [X] T008 [P] [US4] Write planning/vibehost-switch-steps.md
- [X] T009 [P] Add the names to apps/web/.env.example and describe them in apps/web/CLAUDE.md

## Check

- [X] T010 Lint, type check, tests

## Review fixes (round 1)

- [X] T011 Trust CF-Connecting-IP only with the Cloudflare secret header (limits.ts, tests, steps)
- [X] T012 Accept only IP addresses from that header
- [X] T013 Update the comment in lib/analytics/track.ts

## Review fixes (round 2)

- [X] T014 Log a warning when a Cloudflare request lacks the secret, and check it in the steps
- [X] T015 Limit the header rule to the app's hostnames
- [X] T016 Reword the spec's on/off scenarios
