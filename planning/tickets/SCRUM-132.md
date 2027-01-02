# SCRUM-132: T-02 CI database job and Playwright on plain Postgres

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-132
- **Story ID:** T-02 (local-first plan calls the tests-and-CI work "T-01"; see section 5)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

CI must test the stack the app now runs on. The database job runs the pgTAP tests of `db/` on PostgreSQL 16
instead of Supabase. The browser-test job starts PostgreSQL and the local mail inbox instead of Supabase.
Browser tests that seed data or accounts through Supabase are moved to the new database and sign-in, and the
regression suite passes again.

From comments: the seed must set `product.image_key` and the card image specs expect `/media/<key>`
(SCRUM-130); CI should also run `npm run test:accounts` (SCRUM-131).

## 2. User story analysis

Technical task (CI and test maintenance), worded as a story. No user-facing outcome, so no INVEST check.

- Purpose: merges are checked against the real stack.
- Main steps: move the Playwright seed and account helpers to PostgreSQL; fix the specs; change `ci.yml` and
  `regression.yml`; run everything.
- Edge cases: tests run in parallel against one database; specs that expect no stored exchange rate; a local
  run must not write into the developer's own data (catalog, price history); sign-in needs `APP_URL` to match
  the port the tests pick.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | CI database job runs pgTAP on a postgres:16 service container | Clear | Proposal: start the same `docker-compose.yml` containers as local (postgres:16 plus pgTAP), so CI and local cannot differ. |
| 2 | e2e-web job starts Postgres and the dev inbox | Clear | |
| 3 | Playwright tests that depended on Supabase sign-in are updated | Clear | In practice every seeded spec depends on Supabase (REST seeding), not only sign-in. All are in scope. |
| 4 | The regression suite passes | Clear | |
| 5 | Lint, type check, Vitest, pgTAP and Playwright are green in CI | Clear | `e2e-web` does not run on pull requests; prove it with "Run workflow" on the ticket branch. |
| 6 | (comment) `test:accounts` runs in CI | Clear | |
| 7 | (comment) image specs expect `/media/<image_key>` | Clear | |
| 8 | The concurrent portfolio delete check (SCRUM-87) still runs in CI | Missing | It uses Supabase. Proposal: port it to the `db/` database, so no coverage is lost. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-131 tests for sign-in, ownership, money | Jira link | Done | None |
| SCRUM-144 local acceptance run | Jira link | Backlog | Blocked by this ticket |
| Docker | local | Running (29.10.1) | None |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Story ID and size | T-02, 3 points | Local-first plan: tests and CI are "T-01" (8 points), "T-02" is docs | - | Jira split T-01 into SCRUM-131 and SCRUM-132; follow Jira |
| Service container | postgres:16 service container | Same | - | A GitHub service container cannot use our Dockerfile (pgTAP); Compose containers satisfy the intent |

The sprint plan and `tcgdane-backlog.csv` do not list the local-first stories.

## 6. Technical approach and subtasks

1. Throwaway test database: `run-e2e.mjs` (or a Playwright global setup) creates `tcgdane_e2e` from
   `db/migrations` and `db/local`, points the app at it and drops it afterwards, as `test-accounts.ts` does.
2. Replace the Supabase REST calls in `e2e/web/helpers` with SQL through `pg`, keeping the helpers' names so
   that most specs do not change. Accounts: insert `app_user` and a `credential` account with the library's
   password hash.
3. Run the suite; fix specs that expected Supabase behaviour, without loosening them.
4. `ci.yml`: database job (compose database, pgTAP, `test:accounts`, ported race check); `e2e-web` job
   (compose database and inbox, no Supabase). `regression.yml`: the same.
5. Run lint, type check, Vitest, pgTAP, Playwright; then `ci.yml` by hand on the branch.

`supabase/` and its tests stay in the repository but leave CI: the schema is frozen (CLAUDE.md "Database").

3 points looks low: about 150 specs depend on the helpers.

## 7. Risks and open questions

1. (Settle during work) Specs may assert behaviour that changed with the new sign-in. Where the app differs
   from the spec's earlier agreed behaviour, that is an app bug to report, not a test to loosen.
2. (Settle during work) Sign-in limits are kept in memory and may affect many tests from one client.
3. (Settle during work) CI time: the job is slow and stays off pull requests.

## 8. Verdict

Ready to start. The one dependency is Done, Docker is available, and the open points can be settled while
building.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is "pgTAP on a postgres:16 service container" met? → CI starts the `db` service of `docker-compose.yml` (built from `postgres:16` plus pgTAP) and runs `npm run db:test`, instead of a GitHub `services:` block.
- Do the Supabase pgTAP tests stay in CI? → No. `supabase/` and its tests stay in the repository unchanged; the CI `database` job runs `db/tests` only.
- What happens to the concurrent portfolio delete check (SCRUM-87)? → Port it to the `db/` database with the same six checks and keep it in the CI `database` job.
- Does CI run `npm run test:accounts`? → Yes, in the `database` job.
- Which database do the browser tests use? → A throwaway `tcgdane_e2e` database built from `db/migrations` and `db/local`, dropped afterwards. The developer's `tcgdane` database is not written to.
- How are specs that depend on Supabase handled? → All of them, in `e2e/web/regression` and `e2e/web/tickets`, move to the new database and sign-in. No test may still skip because a Supabase variable is missing, and no assertion is loosened. Where the app differs from earlier agreed behaviour, report it as an app bug.
- Do the `e2e-web` job and `regression.yml` both change? → Yes. Both start PostgreSQL and Mailpit and no Supabase. `e2e-web` still does not run on pull requests and keeps the repeated set browsing step.
- How is "green in CI" shown? → CI checks on the pull request, plus `ci.yml` run by hand on `tickets/SCRUM-132` for `e2e-web`.
- Which image address do the card image specs expect? → `/media/<image_key>`, with `product.image_key` set by the seed (comment from SCRUM-130).

### Notes
- `planning/tcgdane-v4-backlog.csv` does list this story (T-02, 3 points, depends on T-01), although section 5 names only the older plan and CSV.
- `e2e/web/CLAUDE.md` describes the Supabase seeding and variables, so it needs updating together with the helpers. SCRUM-133 covers the other documents.
- There are 164 spec files, 152 of which import a helper or fixture, so 3 points looks low. The estimate is unchanged.

### Owner answers
(Left for the owner. Keep whatever is written here.)
