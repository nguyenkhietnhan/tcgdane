# SCRUM-144: Q-01 Local acceptance run on a clean checkout

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-144
- **Story ID:** Q-01
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-23, Ready to start. The auto review found that the local price backfill is not finished (SCRUM-129 comment 10222: 278 of about 1,050 days, stopped on low memory; T007 in its `tasks.md` unticked). Sections 4, 6 and 7 now say so. No ticket or dependency change.

## 1. What the ticket asks for

Prove that the local build is complete before anything is deployed: run the "Ready to deploy" checks of PRD v4 section 7 on a clean checkout with an empty database, and record the result and the commit in `planning/`.

## 2. User story analysis

- **Who:** the owner. **What:** proof the local build is complete. **Why:** to deploy with confidence.
- **Format:** follows "As a ..., I want ..., so that ...".
- This is a verification task with no new user-facing behaviour (typed Story). INVEST is skipped.
- **Main flow:** clean checkout → `npm ci` → empty database and inbox → lint, type check, Vitest, pgTAP, ownership tests → jobs and backfill → sign up, verify, add a card → 360px and 1440px walk-through → search timing → Playwright regression suite → dump and restore → record.
- **Edge cases:** a check fails; an external source (TCGdex, TCGCSV, currency-api) is down; a full import and backfill take hours; a restore into a new server lacks the database roles, which `pg_dump` does not include.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Clean checkout and freshly reset database | Ambiguous | "Reset" must not wipe the developer database, which holds imported and backfilled data. Proposal: a new clone with its own Compose project name and ports, so it starts empty. |
| 2 | Sign up through the inbox, add a card, see its value in under 2 minutes | Clear | Time from opening the sign-up page to the value on screen. |
| 3 | Ownership tests pass | Clear | `npm run db:test`, `npm run test:accounts`, and the browser tests (PRD v4 7). |
| 4 | Jobs and backfill run | Clear | `import:catalog`, `ingest:prices`, `ingest:fx`, `copy:images`, `backfill:prices` on the empty database (PRD v4 7, plan phase 7). |
| 5 | Every L-feature works at 360px and 1440px | Ambiguous | "Works" proposal: the page loads with real data, its main action succeeds, no horizontal overflow, no console error. L-features are L1-L15 of PRD v4 section 2. Google sign-in (part of L8) needs the owner's own client and is recorded as not tested (PRD v4 9, question 2). |
| 6 | Search p95 under 500 ms | Clear | `npm run time:search` on the imported catalog. |
| 7 | Full Playwright regression suite passes | Clear | `e2e/web/regression`. |
| 8 | A dump restores into an empty one | Clear | Restore into an empty database on a new server, then compare row counts. |
| 9 | Result and commit recorded in `planning/` | Clear | |
| M | Lint, type check and Vitest green on the clean checkout | Missing | PRD v4 section 7 lists them. |
| M | What happens when a check fails | Missing | Plan phase 7: "Anything failing goes back to its phase". |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-132 T-02 CI database job | Jira link, CSV | Done | None |
| SCRUM-138 UI-05 Card page | Jira link, CSV | Done | None |
| SCRUM-141 UI-08 Collections | Jira link, CSV | Done | None |
| Other phase 0-6 stories | Jira search | Done (no other story of these phases is open) | None |
| Docker, Node 24 | plan | Running | None |
| Google OAuth client for localhost | PRD v4 9 | Not in `.env.local` | Google sign-in cannot be checked; does not block |
| Full price backfill (SCRUM-129 T007) | SCRUM-129 comment 10222 | 278 of about 1,050 days downloaded and loaded (2024-02-08 to 2024-11-11) | Part of this run; does not block the start |
| 7-Zip | SCRUM-129 | Installed at `C:\Program Files\7-Zip` | None |
| SCRUM-145 H-01 | Jira link | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Lint, type check, Vitest, pgTAP green | Not listed (only ownership tests and Playwright) | Plan phase 7 refers to PRD v4 7 | Listed in PRD v4 7 | Run them all |

PRD v4 and the local-first plan are still marked Draft; phases 0-6 were built from them, so they are used here.

## 6. Technical approach and subtasks

1. Clean clone of the branch's base commit in a temporary folder, with its own `COMPOSE_PROJECT_NAME` and ports; `npm ci`.
2. Lint, type check, Vitest, build; `db:reset`, `db:test`, `test:accounts`.
3. Jobs and backfill into the empty database. The existing `.cache/tcgcsv-archive` must be copied into the clean checkout first. About 770 days have never been downloaded, so this run downloads them at the script's pacing (hours; it may need resuming after a memory stop). The backfill passes only when it has run through the latest archive day and exits 0; a day with no archive is not a failure.
4. `time:search`.
5. Timed sign-up to card value; walk-through of L1-L15 at 360px and 1440px with screenshots.
6. Playwright regression suite.
7. Dump, restore into a new empty server, compare.
8. Write `planning/acceptance/<date>-local-acceptance.md` with commit, commands, results and what was not checked.

Story points 5 look reasonable for the checking; the full import and backfill add waiting time.

## 7. Risks and open questions

1. When a check fails, is it fixed in this ticket? Proposal: fix only defects in tests, scripts or docs that stop the check from being run; an app defect is recorded as failed, becomes a bug ticket, and the run is not reported as passed (plan phase 7).
2. Full data or seed data? Proposal: real data from the jobs, because the criterion says jobs and backfill run.
3. `ingest:prices` asks TCGCSV for a full sync; its source asks for one a day. One extra run for this check is acceptable (first run of an empty database).

Risks: the backfill takes hours and stopped once on low memory, so it may have to be resumed; a fresh `db:reset` in the developer's own project would delete local data (avoided by item 1 of section 6); a host restore needs the roles created first.

## 8. Verdict

**Ready to start.** All dependencies are done and the open points have answers that can be applied during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 2

### Defects
None. The round 1 defect (unfinished price backfill) is fixed in sections 4, 6 and 7.

### Needs owner
None

### Auto-accepted
- Which database and checkout are used? → A new clone in a temporary folder, with its own `COMPOSE_PROJECT_NAME` and database, SMTP and inbox ports set for every command. The developer's database and volume are never reset.
- What does "every L-feature works" mean? → For each of L1-L15 (PRD v4 section 2), at 360px and 1440px: the page loads with real data, its main action succeeds, no horizontal overflow, no console error. L14 is checked only as far as it works without an analytics vendor.
- Google sign-in has no local client. → Email sign-up is the tested path (PRD v4 section 8). Google sign-in is recorded as not tested.
- How is "under 2 minutes" timed? → From opening the sign-up page to the card's value on screen.
- Which Playwright tests must pass? → The `e2e/web/regression` suite (Jira and plan phase 7). No new specs are written.
- Are lint, type check, Vitest and pgTAP part of the run? → Yes, all must be green on the clean checkout (PRD v4 section 7).
- How is the restore checked? → Dump the run's database, create the needed roles on a new empty server, restore, compare row counts.
- What happens when a check fails? → Only defects in tests, scripts or docs that stop a check from running are fixed here. An app defect is recorded as failed, gets a bug ticket, and the run is not reported as passed.
- Real or seed data? → Real data from the jobs.
- How often is TCGCSV's daily sync run? → `ingest:prices` is run once for this check (PRD v4 sections 5 and 7) and not repeated within 24 hours.
- What happens to the price archives the run downloads? → Before the clean checkout is deleted, copy its `.cache/tcgcsv-archive` back into the developer checkout's `.cache/`, so no day is downloaded from TCGCSV twice.
- How are the run's commands kept off the developer database? → Besides `COMPOSE_PROJECT_NAME` and the port variables, every database and SMTP address in the clean checkout's `.env.local` points at the run's own ports, and this is checked before any job or `db:reset` runs.

### Notes
- The sprint plan and CSV still use the ID Q-01 for an older story, "E2E tests and performance pass". SCRUM-144's criteria come from the local-first plan, phase 7.
- Section 4 gives "CSV" as a source for SCRUM-132, 138 and 141; the CSV does not list them. Their Done status is confirmed by the Jira links.
- The run's backfill fills the run's own database, not the developer's: SCRUM-129 T007 stays open unless `npm run backfill:prices` is also run there.
- SCRUM-149 (whether card images may be stored and shown) is still open. It is about launch and does not stop this local run.
- SCRUM-150 (the "24h change" can compare with a very old price) is open; if the walk-through sees it, it is already ticketed.

### Owner answers
(Left for the owner. Keep whatever is written here.)

- 2026-12-24: The terms, privacy and takedown contact pages (part of L13) are left for later. Continue SCRUM-144 without them: the record lists them as not built and deferred by the owner, they do not count against the overall result, and they get a follow-up ticket. Account deletion is still checked.
- 2026-12-24: Skip finishing the price history backfill and the image copy in the run's clean copy. They are recorded as skipped by the owner and do not count against the overall result.
