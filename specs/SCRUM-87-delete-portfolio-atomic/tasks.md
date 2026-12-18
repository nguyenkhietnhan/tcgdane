# Tasks: Delete a portfolio with the confirmed holding count

## Phase 1: Foundational

- [X] T001 Create migration `supabase/migrations/<timestamp>_delete_portfolio.sql` with `public.delete_portfolio` per contracts/delete-portfolio.md

## Phase 2: User Story 1 - no unconfirmed holding is deleted (P1)

**Independent test**: quickstart.md database commands.

- [X] T002 [US1] pgTAP tests of the results and access in `supabase/tests/database/delete_portfolio.test.sql`
- [X] T003 [US1] Two-session check (insert first, move first, delete first) in `scripts/check-delete-portfolio-race.sh`
- [X] T004 [US1] Run the check in the `database` job of `.github/workflows/ci.yml`
- [X] T005 [US1] Call the function from `deletePortfolio` in `apps/web/src/app/portfolio/actions.ts`

## Phase 3: User Story 2 - deleting works as before (P2)

**Independent test**: Vitest file below and the existing portfolio Playwright specs.

- [X] T006 [US2] Vitest tests of the action, including the `PGRST202` fallback and bad confirmed counts, in `apps/web/tests/portfolio/actions.test.ts`

## Phase 4: Polish

- [X] T007 Describe the function and fallback in `apps/web/CLAUDE.md`

## Review fixes (round 1)

- [X] T008 [US2] Unverified caller on their default portfolio gets `default` (migration and pgTAP)
- [X] T009 [US1] Race check fails on a missed overlap and matches the foreign key error
