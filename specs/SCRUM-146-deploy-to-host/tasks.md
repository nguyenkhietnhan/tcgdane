# Tasks: Run TCG Dane on the host

## US1 Daily prices on the host

- [X] T001 [US1] `JOB_DATABASE_PLAIN_HOST` in `apps/web/src/lib/jobs-db.ts`, with tests in `apps/web/tests/jobs-db.test.ts`
- [X] T002 [US1] Rate run success rule in `apps/web/src/lib/fx/cli.ts`, used by `apps/web/scripts/ingest-fx.ts`
- [X] T003 [US1] Run state and runner in `apps/web/src/lib/jobs-run/`, with `apps/web/tests/jobs-run.test.ts`
- [X] T004 [US1] Route `apps/web/src/app/api/jobs/daily/route.ts`, with `apps/web/tests/jobs-route.test.ts` (including: only jobs-run opens the jobs connection in `src/`)
- [X] T005 [US1] `.github/workflows/host-prices.yml`, with `apps/web/tests/host-prices-workflow.test.ts`

## US3 Tested versions on the host

- [X] T006 [US3] `apps/web/scripts/web-lockfile.ts`, `npm run lock:web`, `apps/web/package-lock.json`, `apps/web/tests/web-lockfile.test.ts`
- [X] T007 [US3] Check: a copy of `apps/web` alone installs and builds; root build still works

## US2 Owner's steps

- [X] T008 [US2] `planning/vibehost-deploy-steps.md` (check the data load commands on a throwaway database holding old rows)
- [X] T009 [US2] Record observations and decisions in `planning/vibehost-migration-plan.md`
- [X] T010 `apps/web/.env.example`, `apps/web/CLAUDE.md`, `CLAUDE.md`
- [X] T011 Lint, type check, tests, build and a local trial of the route and the workflow script

## Manual (owner, after the merge)

- [ ] M001 Follow `planning/vibehost-deploy-steps.md`
