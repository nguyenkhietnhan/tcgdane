# Tasks: Portfolio CRUD

## Foundational

- [X] T001 Migration `supabase/migrations/<ts>_default_portfolio.sql`: `portfolio.is_default`, backfill, one default per user, sign-up trigger, column grants, delete policy (data-model.md `portfolio.is_default`, `portfolio.name`)
- [X] T002 pgTAP `supabase/tests/database/default_portfolio.test.sql`: new and existing accounts, refused delete and insert of the mark, rename kept, account deletion
- [X] T003 [P] `apps/web/src/lib/portfolio/name.ts` (name rules, messages; data-model.md `portfolio.name`) with `apps/web/tests/portfolio/name.test.ts`

## US1: see and create (P1)

- [X] T004 [US1] `apps/web/src/lib/portfolio/list.ts`: read all rows in pages with holding counts, pick and sort the default; `apps/web/tests/portfolio/list.test.ts`
- [X] T005 [US1] `createPortfolio` in `apps/web/src/app/portfolio/actions.ts`
- [X] T006 [US1] `apps/web/src/components/portfolio/PortfolioManager.tsx` and `portfolio.module.css`: list and create form; wire `apps/web/src/app/portfolio/page.tsx`

## US2: rename (P2)

- [X] T007 [US2] `renamePortfolio` in `actions.ts` and the rename form in `PortfolioManager.tsx`

## US3: delete (P3)

- [X] T008 [US3] `deletePortfolio` in `actions.ts` and delete with confirmation in `PortfolioManager.tsx`
- [X] T009 `apps/web/tests/portfolio/actions.test.ts` and `manager.test.tsx` for the three actions and the markup

## Polish

- [X] T010 Update `apps/web/CLAUDE.md`; run lint, type check, tests and database tests

Order: T001 to T004, then T005 to T008, then T009 and T010. MVP: US1.

## Review fixes (round 1)

- [X] T011 Revalidate only after a success or a "gone" result (`app/portfolio/actions.ts`)
- [X] T012 An auth-service failure reports "not saved" instead of redirecting (`actions.ts`)
- [X] T013 Default = oldest portfolio, in `lib/portfolio/list.ts` and the migration backfill; update spec and data model
- [X] T014 Ask again when there are more holdings than were confirmed (`actions.ts`, `PortfolioManager.tsx`)
- [X] T015 Keep text typed while a create is saving (`PortfolioManager.tsx`)

## Review fixes (round 2)

- [X] T016 A 408 or 429 auth failure is a failed save, not signed out (`lib/portfolio/auth.ts`)
- [X] T017 The Portfolio page shows an error on an auth outage (`app/portfolio/page.tsx`)
- [X] T018 A portfolio deleted just before the delete reports "gone" (`actions.ts`)
- [X] T019 Match the report to FR-010 (`planning/tickets/SCRUM-30.md`)
