# SCRUM-146: C-01 Deploy code and database to the host and set environment variables

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-146
- **Story ID:** C-01 (v4 backlog, `planning/tcgdane-v4-backlog.csv`). Not the C-01 "Pokemon catalog import" of the v1 plan.
- **Analyzed:** 2026-12-25
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-25, Not ready (gate ASK). The ticket is unchanged. The owner answered in chat on 2026-12-25 (section 9, "Owner answers"): the daily job is triggered over HTTPS from GitHub Actions and runs inside the app; the owner will do the host steps. The host dashboard was checked (no cron or worker, internal database address exists, no lockfile, Node 22 on the last build). Verdict is now Ready to start.

## 1. What the ticket asks for

- Run the app on Vibe Host with its PostgreSQL 16 database, linked to the website and backed up.
- Load the data from the local dump, apply `db/migrations`, restore one host backup and record how.
- The owner enters the environment variables in the host's settings.
- The daily price job writes to the host database.
- Check that sign-in works at the real `APP_URL` and `AUTH_URL`.

## 2. User story analysis

A deployment task typed "Story": its steps are operations on the host, so no INVEST check.

Main flow: the repository part is merged; the owner redeploys, loads the data, sets the variables, checks the pages and sign-in, sets up the daily trigger, restores a backup and keeps a copy off the host.

Edge cases: a second trigger while a run is going; the app restarts during a run; a wrong or missing trigger secret; a restore overwrites the loaded data; the external connection is left open.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Source deployed, database created and loaded from the local dump | Clear | Owner. Catalog, price and FX data only (N10). Website and database from the dry run are reused. |
| 1b | Host backup restored once and checked | Clear | Owner. The host offers restore and download. Check: row counts, Home, `/sets`, `/explore`. |
| 1c | A database copy is kept off the host | Clear | Constitution. Owner downloads a backup. |
| 2 | Owner enters the variables; no key in chat or the repository | Clear | Owner. |
| 3 | The daily job writes to the host database and stores the source | Clear | HTTPS trigger (owner answer). Proved on the host by the owner; proved locally by tests. |
| 4 | Sign-in works with the real `APP_URL` and `AUTH_URL` | Clear | Owner, with the Resend account address. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-145 dry run | Jira link | Done | Website and database exist. |
| Host steps and secrets | Owner answer | Agreed, after the merge | Blocks Done, not the repository part. |
| SCRUM-157, SCRUM-158 | Jira | In Testing | Need the same redeploy. |
| Owner adds the new workflow to `main` | GitHub schedules run from the default branch | Not done | Blocks the daily schedule. |
| Verified mail domain | Migration plan | Not done | Before the cutover, not for this ticket. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Daily job | Workflow points at the host database, or runs on the host | Migration plan 2026-12-24: host cron, else GitHub Actions with TLS, else managed PostgreSQL | Constitution: daily jobs on GitHub Actions | Owner, 2026-12-25: GitHub Actions calls the app over HTTPS; the job runs on the host. Record it in the plan file. |
| `main`'s `prices.yml` | "The daily Prices workflow" | It writes to the fallback app's database | M11: old app untouched | Leave it. Use a workflow with its own file name. |
| Price source calls | Nothing | `CLAUDE.md`: TCGCSV once a day | D18: one sync a day | Until the cutover the fallback and the host each sync once a day. Run them at the same quiet hour or later, never more than once each. |
| Build | No root directory field | Dry-run steps: builds from the root | Nothing | The build log shows the host builds `apps/web` with no lockfile. Record it and pin versions. |
| Backups | Host backup restored once | Migration plan: the same | Constitution: also a copy off the host | Add the copy. |

## 6. Technical approach and subtasks

1. A protected route in the app starts the price job, then the FX job, in the running server, answers at once and reports the last run's state to a second, equally protected request. One run at a time. Off when its secret is not set.
2. `openJobDatabase` (`apps/web/src/lib/jobs-db.ts`) keeps requiring `verify-full`; an explicit setting may name one internal host that is allowed without TLS. Tests show any other remote host is still refused.
3. A new workflow with its own file name triggers the route daily and fails when the run fails. It needs no checkout, only two repository secrets (address and trigger secret).
4. A lockfile for `apps/web` so the host installs the tested versions, with a test that it stays in step.
5. `planning/vibehost-deploy-steps.md` for the owner: redeploy, variables, linking the database, data load, trigger secrets, adding the workflow to `main`, restore, off-host copy, closing the external connection.
6. Record the dry-run results and these decisions in the plan file.

About 5 points looks right.

## 7. Risks and open questions

1. The web app's environment will hold the jobs login, which can bypass row-level security, where before only GitHub held it. Only the job code may use it.
2. A run may be slow or run out of memory on 0.2 core and 1 GB. Only a run on the host shows it.
3. A restart during a run loses its state; the workflow must report that as a failure.
4. Linking the database in the dashboard may inject variables that override `DATABASE_URL`; check after linking.

## 8. Verdict

**Ready to start.** The repository part can be built and merged; the ticket is not Done until the owner's host steps and checks pass.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-25
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Order of work → build the repository part and merge it into `dev`; SCRUM-146 is not moved to Done until the owner's host steps and checks have passed.
- Owner steps that follow from the HTTPS trigger → `planning/vibehost-deploy-steps.md` lists them with the other host steps: set the trigger secret on the website, add the two GitHub repository secrets (address and trigger secret), and put only the new workflow file on `main` (never a merge of `dev` into `main`; `main`'s `prices.yml` is not changed). The steps say that a push to `main` also makes a new release and redeploys the fallback app.
- Which data goes to the host database → `db/migrations` first, then only the catalog, price and FX tables listed in `planning/vibehost-dry-run-steps.md` section 2; no account or collection (N10). Check first that the local dump holds no `db:seed` test data. The dry-run database is reused and may already hold some of these rows and test accounts, so the steps must say how to replace the catalog safely. The `tcgdane_app` and `tcgdane_jobs` logins exist from the dry run or are created with new passwords; never load `db/local`.
- How the restored backup is "checked" → row counts of the loaded tables match those taken before the restore, and Home, `/sets` and `/explore` show data. Restore before any real person signs up; record the steps and date in `planning/vibehost-migration-plan.md`.
- Off-host copy required by the constitution → the owner downloads one backup file from the host and keeps it outside the repository; the date goes in the plan file.
- "Real" `APP_URL` and `AUTH_URL` in this ticket → the website's host address; SCRUM-147 changes both when the domain moves.
- Sign-in check without a verified mail domain → use the owner's Resend account address (a verified domain is needed before the cutover, not for this ticket).
- Branch deployed → `dev`, until the owner updates `main`.
- Daily job → a new workflow with its own file name calls the protected route once a day after TCGCSV publishes, waits for the run's result and fails on failure or lost state. A manual start is only for the first run or to retry a failed one. The route is off when its secret is unset, takes the secret in a header (not in the address), runs one job at a time, and returns and logs no connection details.
- Jobs login in the web server → allowed only for the price and FX job: no other app code reads `JOB_DATABASE_URL` or opens the jobs connection (covered by a test), and the request's content never reaches a query. `DATABASE_ADMIN_URL` is not set on the website.
- Database address without TLS → `verify-full` stays the default; a plain connection is allowed only when a separate setting names that exact internal host, with tests that any other remote host is still refused. The host name is entered only in the host's settings, never committed.
- TCGCSV during the overlap → the host database and the fallback's database each sync at most once a day (the ticket's daily job plus M11); the overlap ends at the cutover.
- Node and dependency versions → check in the redeploy's build log that Node 24 is used with no `EBADENGINE` warning and which versions are installed, before recording how the host builds. Any lockfile added for `apps/web` must leave the root `npm ci`, the local build and the Vercel build working.
- Storage (R2) and Sentry variables → set in SCRUM-147; card images stay missing until then. The Google client pair is optional and stays unset here.
- Outside database connection → allow-list limited to the owner's IP address while loading, switched off afterwards. If the website can reach the database only by the external address, stop and ask.

### Notes
- To tell the owner: besides the host steps they agreed to, the HTTPS trigger needs two GitHub repository secrets and the new workflow file on `main` (GitHub runs schedules only from the default branch).
- Until the cutover TCGCSV is synced twice a day in total (fallback and host); `planning/decisions/D18-price-source.md` gives its limit as one sync per 24 hours.
- Whether a full price run finishes on 0.2 core and 1 GB is untested; only a run on the host shows it.
- Off-host backup copies on a regular schedule, needed once real people have collections, are in no ticket seen in this review.
- A verified sending domain is still needed before the cutover.
- The data load sends the superuser password over a connection without TLS; change that password afterwards if the dashboard allows.
- The Plus price, renewal price and bandwidth (Q5) are still not recorded.

### Owner answers
Checked 2026-12-25 by Claude in the owner's Vibe Host dashboard (read-only), at the owner's request. All `[Observed]`.

- Q3: no cron or background worker option on the website's tabs (domain, resources, variables, Git, access) or in the sidebar. The templates page was not opened.
- Website `tcgdane` (`app-am52uy.n4.tinhgon.xyz`) and its PostgreSQL 16 database still exist. 0.2 core, 1 GB RAM. Auto deploy is off. Last deploy 2026-12-25 01:13 (v3), before the SCRUM-157 and SCRUM-158 merges.
- The database has an internal address (not recorded here: public repository).
- External connection is on, limited to one IP address. No TLS option seen.
- The database page shows it as not linked to the website (the website points at it through its own variables). The automatic backup schedule still covers it: a 424 KB database backup succeeded on 2026-12-25 02:00.
- Backups offer restore and download.
- Build log v3: the host detects the subfolder `apps/web`, finds no lockfile (versions not pinned), and uses Node 22.19.0.
- `/sets` on the site links to 2 sets only, so the full data is not loaded.

Owner's answers in chat, 2026-12-25:

1. Daily prices: GitHub Actions calls a protected HTTPS address in the app, which runs the job over the internal database address.
2. Host steps after the repository part is merged: yes.
