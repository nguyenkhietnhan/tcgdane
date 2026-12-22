# Tasks: Trial host gate (option A or B)

**Input**: `specs/SCRUM-108-trial-host-gate/` (spec.md, plan.md, research.md, data-model.md, quickstart.md)

**Tests**: no automated tests; the spec asks for none and no product code changes. Checks are those
in quickstart.md.

**(owner)** marks a step only the owner can do. Commit and push only when the owner agrees; T011,
T016 and T018 need pushed code. Never write a connection string, host name or password into a
tracked file, Jira or chat. `apps/web/` and `supabase/` stay unchanged.

## Phase 1: Setup

- [X] T001 Create `spikes/vibehost-trial/` with `package.json` (private, `"type": "module"`, Node 24.x; `next` 16.5.1, `react` and `react-dom` 19.3.1, `pg`), its own lockfile via `npm install`, and `spikes/vibehost-trial/README.md` saying the folder is throwaway and which environment variable it needs (`TRIAL_DATABASE_URL`)
- [X] T002 Create `spikes/vibehost-trial/probe/db.js`: connect with `pg` using `TRIAL_DATABASE_URL`, try an encrypted connection first and then an unencrypted one, report which worked, and print only error codes and messages with host, user and password removed

## Phase 2: Ready before the trial (blocks all stories)

**Purpose**: no trial day is spent on our own bugs.

- [X] T003 Write `spikes/vibehost-trial/probe/abilities.js`: the Q1 checks of research.md "Q1: database abilities", each reported on its own line as works or fails, plus `select version()`. Stop without changes if the database already has an `auth` schema or any of the three roles. After creating the roles, grant them to the current account so `set local role` works (PostgreSQL 16+). If BYPASSRLS fails, try a per-table policy for `service_role`. Drop only what the script created
- [X] T004 [P] Write `spikes/vibehost-trial/probe/connect.js`: one Q2 connection, reporting success or the error code and whether it was encrypted
- [X] T005 [P] Write `spikes/vibehost-trial/probe/setup.js` (creates `probe_hello` with one made-up row and `probe_tick`) and `spikes/vibehost-trial/probe/tick.js` (fetches a public HTTPS page, inserts time and HTTP status into `probe_tick`), the Q3 job
- [X] T006 [P] Write the app `spikes/vibehost-trial/app/page.js` and `app/layout.js`, reading the `probe_hello` row and `process.version` at request time, with `next.config.js` setting `turbopack.root` to the spike folder; add `dev`, `build` and `start` scripts to `spikes/vibehost-trial/package.json`
- [X] T007 Run T003 to T006 against a local plain PostgreSQL 17 container (not the Supabase one), as a non-superuser with CREATEROLE and CREATEDB; run `npm run build` in `spikes/vibehost-trial/`. If Docker is not available, say so in the README and skip the database run
- [X] T008 [P] Draft the support questions (scheduled jobs; renewal price, VAT, minimum term, promotion end, bandwidth, connection limit, storage, backup and restore; SMTP) in Vietnamese in `spikes/vibehost-trial/support-questions.md`
- [X] T009 Create `.github/workflows/vibehost-probe.yml`: runs on push to `tickets/SCRUM-108` for paths `spikes/vibehost-trial/**` and the workflow itself, `contents: read`, Node 24, `npm ci` in the spike folder, then `connect.js` with `TRIAL_DATABASE_URL` from secrets; skip with a message when the secret is empty
- [ ] T010 (owner) Open the trial, after checking what payment or personal details it asks for; create one database and one app; send `support-questions.md`; put the connection string in `spikes/vibehost-trial/.env` (ignored by git), the app's secret settings and the repository secret `TRIAL_DATABASE_URL`

## Phase 3: User Story 1 - can the database and sign-in move (P1, MVP)

**Goal**: Q1 and Q2 (and Q3 when Q2 is "no") answered from tests.

**Independent test**: each answer says yes, no or partly, with evidence from the trial.

- [ ] T011 [US1] Run `probe/abilities.js` against the trial database; then run `probe/connect.js` from the owner's machine and from the `vibehost-probe` workflow (push the branch once the owner agrees); run `probe/setup.js`
- [ ] T012 [US1] Only if Q2 is "no": (owner) set `probe/tick.js` as a scheduled job on the host; confirm two unattended runs added rows to `probe_tick`, and record the shortest interval, run-time and memory limits and where the log is
- [ ] T013 [US1] Record Q1 and Q2 (and T012's result) in `planning/vibehost-migration-plan.md`, in Vietnamese, with the fields of data-model.md `Host answer` (Question, Result, Tag, Source, Date, Evidence)

**Checkpoint**: option B is possible or out, by the rules in data-model.md "Decision".

## Phase 4: User Story 2 - app and database running on the host (P2)

**Goal**: an empty app on the host shows a value from the trial database.

**Independent test**: the public HTTPS address shows the `probe_hello` row and Node 24.

- [ ] T014 [US2] (owner) Deploy `spikes/vibehost-trial/` from the repository (branch `tickets/SCRUM-108`, root directory set to the folder), or by ZIP if the owner will not connect the repository
- [ ] T015 [US2] Open the public address and check the value and Node version; record in `planning/vibehost-migration-plan.md` whether the host builds from a subfolder, or that it was not tested and what support says

## Phase 5: User Story 3 - decide with costs and limits in view (P3)

**Goal**: Q3 to Q6 answered and the owner's decision recorded.

**Independent test**: the migration plan answers Q3 to Q6 and the Decisions table shows a state for N6, N7 and N11.

- [ ] T016 [US3] (owner) Collect support's replies and the panel's limits; read the current database size and `price_point` size and row count in Supabase (queries in research.md "Q5: price and limits"); try one backup and restore on the trial if offered
- [ ] T017 [US3] Record Q3 to Q6 in `planning/vibehost-migration-plan.md` with data-model.md `Host answer` fields (Question, Result, Tag, Source, Date, Evidence), including a year's estimate of price history against the storage limit, and a named sending service with its current price if the host has no SMTP
- [ ] T018 [US3] (owner) Choose option A, B or neither and state N6, N7 and N11, by 2026-12-23 (proposal)
- [ ] T019 [US3] Record data-model.md `Decision` (Option, N6/N7/N11, Reason, Date and who): first in the Decisions table of `planning/tcgdane-prd-v3.md`, then in `planning/vibehost-migration-plan.md`

## Phase 6: Wording, cleanup and checks

- [ ] T020 Replace the "Q1 or Q2 is no" fallback wording with the rule of spec FR-008 in N11 of `planning/tcgdane-prd-v3.md`, `planning/vibehost-migration-plan.md` (section 4), `planning/tcgdane-v3-sprint-plan.md` (Gate and risk 1) and `CLAUDE.md` ("Move to Vibe Host")
- [ ] T021 Draft the same change for `.specify/memory/constitution.md` ("Technology and Product Constraints"), with reason, version 2.1.1 and date, and get the owner's approval before saving
- [ ] T022 Correct the migration count (16, not 17) in `planning/tcgdane-prd-v3.md`, `planning/vibehost-migration-plan.md`, `planning/tcgdane-v3-sprint-plan.md` and `planning/tcgdane-v3-backlog.csv`; correct the extension names (`unaccent`) and the backup claim in the migration plan; propose the SCRUM-109 title fix to the owner without editing Jira
- [ ] T023 Remove `.github/workflows/vibehost-probe.yml`; (owner) delete the `TRIAL_DATABASE_URL` secret and disconnect the host from the repository; ask the owner whether to keep `spikes/vibehost-trial/`
- [ ] T024 Run the "Closing checks" of `specs/SCRUM-108-trial-host-gate/quickstart.md`

## Dependencies and order

- T001 and T002, then T003 to T009, then T010. T004, T005, T006 and T008 can run in parallel.
- US1 and US2 need T010. US2 also needs `probe/setup.js` run (end of T011).
- US3 research (T016) can start on day 1; T018 needs US1, US2 and T017.
- T019 to T022 follow T018. T023 and T024 are last.
- Everything from T011 to T016 must finish inside the 7 days; evidence is lost when the account is suspended.

## Parallel examples

- Before the trial: T004, T005, T006, T008 (separate files).
- During the trial: T014 and T016 while waiting for support.
- US1 and US2 tasks otherwise run in order.

## Strategy

The smallest useful result is User Story 1: it alone can rule option B in or out. Do T001 to T009
before the owner opens the trial, then US1, US2 and US3, then the wording and cleanup.
