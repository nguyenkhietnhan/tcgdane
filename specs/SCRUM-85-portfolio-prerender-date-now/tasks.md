# Tasks: Fix the prerender error on the portfolio page

**Input**: [plan.md](plan.md), [spec.md](spec.md), [quickstart.md](quickstart.md)

## Phase 1: Reproduce

- [x] T001 [US1] Reproduce the `Date.now()` error on the dev server with the local Supabase, for `/portfolio` and `/reset-password` (quickstart.md)

## Phase 2: User Story 1 - The portfolio page opens without a server error (P1)

- [x] T002 [US1] Add a test in apps/web/tests/portfolio/page.test.ts that fails if the page reads the session before `connection()`, or swallows its interruption
- [x] T003 [US1] Add `await connection()` outside the `try` in apps/web/src/app/portfolio/page.tsx
- [x] T004 [US1] Only if T001 reproduced it there: same fix in apps/web/src/app/reset-password/page.tsx, with a test
- [x] T005 [US1] Recheck the server log after the fix (quickstart.md)

## Phase 3: Polish

- [x] T006 State the rule for private pages in apps/web/CLAUDE.md
- [x] T007 Run lint, type check, unit tests and the portfolio and sign-in browser tests
