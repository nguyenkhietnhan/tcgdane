# Tasks: Database schema on plain PostgreSQL (D-01)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md)

## Phase 1: Setup

- [X] T001 Add `db/docker/Dockerfile` (postgres:16 + pgTAP, pg_prove), build it from `docker-compose.yml` and mount `db/tests`
- [X] T002 Add `pg` and `@types/pg` to `apps/web/package.json`

## Phase 2: Foundational

- [X] T003 Write runner logic in `apps/web/src/lib/db-migrate/index.ts` (name order, one transaction per file, record in data-model.md `app.schema_migration.name`, advisory lock)
- [X] T004 Write `apps/web/scripts/db-migrate.ts` (`--local` applies `db/local/`)

## Phase 3: User Story 1 - Build from empty (P1)

- [X] T005 [US1] Add `db/migrations/20261211000000_roles_and_users.sql`: roles, `app` schema, `app.current_user_id()`, `public.app_user` with data-model.md `app_user.id`, `app_user.name`, `app_user.email`, `app_user.email_verified`, `app_user.image`, `app_user.created_at`, `app_user.updated_at`
- [X] T006 [US1] Copy the 16 files of `supabase/migrations/` into `db/migrations/` and adapt them (users, current user, no `unaccent`)
- [X] T007 [US1] Add `db:migrate` and migrate in `db:reset` in `package.json` and `apps/web/package.json`

## Phase 4: User Story 2 - Private data (P1)

- [X] T008 [US2] Add `db/local/app_login.sql` (non-superuser login)
- [X] T009 [US2] Port the 16 files of `supabase/tests/database/` into `db/tests/`
- [X] T010 [US2] Add `db/tests/plain_postgres.test.sql`: app login, current user setting, `app_user` access, RLS everywhere, extensions, search accents and apostrophe

## Phase 5: User Story 3 - One command (P2)

- [X] T011 [US3] Write `apps/web/scripts/db-test.ts` (scratch database, pg_prove, exit status) and the `db:test` script

## Phase 6: Polish

- [X] T012 [P] Add `apps/web/tests/db-migrate.test.ts` and update `apps/web/tests/local-env.test.ts`
- [X] T013 [P] Update `CLAUDE.md`, `apps/web/.env.example`, `README.md` if it lists commands
- [X] T014 Run `quickstart.md`, lint, type check, tests; confirm `supabase/` is unchanged

## Dependencies

T001-T004 first; T005 before T006 before T009; T011 needs T004 and T009.

## Review fixes (round 1)

- [X] T015 One source for `TCGDANE_DB_PORT` in `apps/web/package.json` scripts; name it in `apps/web/.env.example`
- [X] T016 `--local` always uses the built local address; `DATABASE_ADMIN_URL` migrates another server without the local login (`apps/web/scripts/db-migrate.ts`, `package.json`)
- [X] T017 Keep the first error when rollback or unlock fails (`apps/web/src/lib/db-migrate/index.ts`)
- [X] T018 Fold the left curly quote in `db/migrations/20261214042214_search_cards.sql`
