# Tasks: Local environment (LF-01)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Phase 1: Tests

- [X] T001 Write a failing Vitest test for the compose file, the root scripts and the setting names in `apps/web/tests/local-env.test.ts`

## Phase 2: US1 - Start the local services (P1)

- [X] T002 [US1] Add `docker-compose.yml` (research.md decisions)
- [X] T003 [US1] Add `db:up`, `db:down`, `db:reset`, `db:psql` to `package.json`
- [X] T004 [US1] Run quickstart steps 1-5 and check the port override and that the Supabase containers are not touched

## Phase 3: US2 - Settings (P2)

- [X] T005 [US2] Add the ten setting names with empty values to `apps/web/.env.example`

## Phase 4: US3 - Fresh clone (P2)

- [ ] T006 [US3] Run quickstart step 6 from a fresh clone without `.env.local`

## Phase 5: Polish

- [X] T007 Describe the commands in `CLAUDE.md` and `README.md`
- [X] T008 Run `npm run lint`, `npm run typecheck`, `npm test`

## Dependencies

T001 before T002-T005. T004 after T002 and T003. T006 after all code is committed locally.
