# SCRUM-128: J-01 Catalog, price and FX jobs on the local database

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-128
- **Story ID:** J-01 (local-first plan, phase 4)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for
The three data jobs write to PostgreSQL directly, as the service role, instead of through Supabase. They fill the local database.

## 2. User story analysis
Format followed. Small (4 points), testable by running the jobs; value: fresh prices for totals. Main flow: import sets, save today's prices, fill missing rates. Edge cases: setting missing (exit 2), database down, a source failure (existing handling), a run repeated the same day (no change).

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Jobs connect directly with the service role and fill the local database | Clear | Needs a new setting and a local login for jobs |
| 2 | Every price keeps its source; older than 48 hours marked stale | Clear | `price_point.source` and `lib/browse/freshness.ts` already do this |
| 3 | Scripts keep relative `.ts` imports | Clear | |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-123 D-01 | Jira link | Done | None |
| Database functions for import, prices, price run | `db/migrations` | Present | None |
| SCRUM-129, 130 | Jira links | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Daily workflow | not mentioned | database URL secret in phase 8 | M11: old app stays untouched | Change the workflow's variable name on `dev`; the secret comes at deploy. `main` keeps its own workflow |

## 6. Technical approach and subtasks
1. A local login `tcgdane_jobs` that may only switch to `service_role`; a setting `JOB_DATABASE_URL`.
2. Replace the three Supabase writers in `lib/catalog`, `lib/prices`, `lib/fx` with PostgreSQL ones behind the same interfaces; no change to import or price logic.
3. Scripts, missing-setting message, workflow variable, tests, docs.
4. Real run against the local database: a few sets, today's prices, the rates.

4 points looks right.

## 7. Risks and open questions
1. Once `dev` reaches `main`, the scheduled job needs a `JOB_DATABASE_URL` secret; until the cutover `dev` must not be merged into `main`, or the hosted app stops getting prices.
2. The real run calls TCGdex, TCGCSV and the currency source. Proposal: two sets only, one price run, rates once.
3. The local database holds made-up test cards. Proposal: empty it before importing real sets, so the two are not mixed.

## 8. Verdict
Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- How do the jobs connect? → A new setting `JOB_DATABASE_URL` and a local login `tcgdane_jobs` (in `db/local`, `noinherit`, member of `service_role` only) that the jobs use by switching to `service_role`. With the setting unset, a job exits 2 and names it; there is no Supabase fallback and no built-in default. The hosted login and secret belong to phase 8.
- What happens to the `Prices` workflow? → On `dev`, both steps of `.github/workflows/prices.yml` pass `JOB_DATABASE_URL` from a repository secret of the same name; no secret is added now. `main` keeps its own workflow and the Supabase writers, so the hosted app keeps getting prices (M11).
- How much does the real run fetch? → `import:catalog` for two sets, `ingest:prices` once (it reads every TCGCSV group, so it is that day's one full sync; repeat only to retry a failure) and `ingest:fx` once (it fills every missing day since 2024-03-06).
- May the local database be emptied before the real import? → Yes, with `npm run db:reset`, after checking that the target is the local database. It holds only test data made by this run (test accounts go too).

### Notes
- `dev` must not be merged into `main` before the cutover. This was already so before this ticket: since SCRUM-124 and SCRUM-126, `dev` reads and signs in on a database the hosted app does not have. After this ticket such a merge would also stop the hosted price job.
- `main` is the default branch and its `prices.yml` is the same as `dev`'s today, so changing the file on `dev` does not affect the schedule.

### Owner answers
(Left for the owner. Keep whatever is written here.)
