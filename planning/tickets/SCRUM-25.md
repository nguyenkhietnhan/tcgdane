# SCRUM-25: P-01 Price adapter and daily ingestion

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-25
- **Story ID:** P-01
- **Analyzed:** 2026-12-16
- **Verdict:** Ready to start

## 1. What the ticket asks for

- A job that runs once a day and saves the current US market price of every card variant we have.
- The price source sits behind an adapter interface, so it can be replaced. TCGCSV is the one implementation (PRD D18).
- Running it twice does no harm, a failed run is visible, and old prices stay.

Out of scope: showing prices (P-04, P-05), stale badge (P-02), VND conversion and FX rates (P-03), sealed and graded prices (P-06).

## 2. User story analysis

- **Who:** a user. **What:** current prices without manual updates. **Why:** to know what cards are worth (implied).
- **Format:** "As a user, I want current prices without manual updates." No "so that" clause.

| Criterion | Result | Reason |
|---|---|---|
| Independent | Pass | F-03 and C-01 are Done |
| Negotiable | Pass | Where the job runs is open |
| Valuable | Pass | Every price feature needs it |
| Estimable | Pass | The source was measured in D18 |
| Small | Partial | 8 points, but one job and one table write |
| Testable | Pass | Adapter, mapping and database writes can be tested with a fake source |

**Main flow**

1. The daily schedule starts the job.
2. The adapter reads the date of the TCGCSV data, the list of Pokémon groups (category 3, English) and each group's prices.
3. Rows are matched to variants by TCGplayer product ID and finish.
4. A price point is written when the price changed; the check date is written for every variant that got a price.
5. The job prints counts and exits non-zero if anything failed.

**Edge cases**

- The source is down, or one group fails: keep stored prices; other groups still load; the run ends as failed.
- A second run on the same day changes nothing.
- A row without a market price, a product we do not have, a variant without a product ID: skipped and counted, never stored as 0.
- One product has several finishes; each variant takes only its own finish's price.
- Old sets use finish names our catalog does not: `1st Edition Holofoil`, `1st Edition`, `Unlimited Holofoil`, `Unlimited` (observed in the Base Set (Shadowless) and other groups on 2026-12-16). A wrong match would show a wrong price.

**Suggested rewrite (proposal):** "As a user, I want current market prices updated daily without manual work, so that I can trust what my cards are worth."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | An adapter interface with one implementation for the chosen source (plan P-01) | Clear | TCGCSV (D18) |
| 2 | Every price point stores `source`, USD price and date | Clear | `price_point` already has these columns. Proposal: date = the date of the TCGCSV data, not the run date |
| 3 | A scheduled job runs daily | Clear | Host is open (question 1) |
| 4 | The job is idempotent | Clear | Same data gives no new or changed price rows |
| 5 | The job logs failures | Clear | Proposal: counts and failures in the job log, non-zero exit |
| 6 | Keeps the last known price if a run fails | Clear | Nothing is deleted; no row for a missing price |
| 7 | Missing: how a TCGCSV finish name maps to our variant finish | Missing | Proposal: exact name first; `Unlimited` counts as `Normal`, `Unlimited Holofoil` as `Holofoil`; `1st Edition` and `1st Edition Holofoil` / `Normal` as `1st Edition`; otherwise no price |
| 8 | Missing: source rules (D18) | Missing | Once a day, custom User-Agent, about 100 ms between requests, server only |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-15 F-03 price source decision | Jira link, plan | Done | none |
| SCRUM-21 C-01 catalog import | Jira link, plan | Done (code in `apps/web/src/lib/catalog/`) | none |
| Price tables `price_point`, `price_check` | repository | Exist, anyone can read, only `service_role` writes | none |
| Database URL and service role key for the scheduled job | implied | Not set: the repository secrets hold only the two deploy hooks | Blocks the job running for real, not the build |
| New migration applied to the hosted database, if one is added | implied | Owner step | Blocks real runs |
| Catalog imported into the hosted database | implied | Unknown; the owner can check the `variant` row count | Without it there is nothing to price |
| SCRUM-26 P-02, SCRUM-46 P-06 | Jira links | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Sprint dates | S2 is active from 2026-12-16 to 12-22 | S2 is Dec 28 to Jan 8 | none | Work is ahead of plan; the owner can update the dates |

Scope, acceptance criteria, points, priority and dependencies agree. The TCGdex price fallback (D18) is not in the ticket's criteria, which ask for one implementation.

## 6. Technical approach and subtasks

Proposal:

1. Source adapter interface and a TCGCSV implementation (`apps/web/src/lib/prices/`), paced, with retries, like `catalog/tcgdex.ts`. Unit tests with a fake fetch.
2. Finish matching as a pure function with unit tests.
3. A migration with a service-role-only database function that takes a batch of prices and writes `price_point` (only on change) and `price_check`. pgTAP tests for idempotency, changes and access.
4. A run script (`npm run ingest:prices`) with counts, failures and exit codes, like the catalog import.
5. A GitHub Actions workflow with a daily `schedule` and a manual trigger. It skips with a clear message or fails when the secrets are missing.
6. Docs: `apps/web/CLAUDE.md`, `.env.example`, README if needed.

Size: 8 points (about 24 hours) is generous for this; unchanged.

## 7. Risks and open questions

1. Where the job runs. Proposal: GitHub Actions (free for a public repository, logs and failure emails built in, no web endpoint to protect). Vercel Cron would need a protected route and a time limit. GitHub runs schedules only from the default branch (`main`), so daily runs begin after the owner merges `dev` into `main` and adds the two secrets. Public logs must show no secrets.
2. Database size on the free tier: rows are added only on change, but prices move often. An estimate, not measured: 20,000 rows a day is roughly 1 to 2 MB a day against a 500 MB limit. Retention is not in scope.
3. TCGCSV is a one-person project with no uptime promise (D18). The stale badge (P-02) covers gaps.
4. No explicit licence to show TCGplayer prices (D18): accepted risk.
5. GitHub disables schedules after 60 days without repository activity.
6. TCGdex price fallback: left out of this ticket; decide later whether it needs its own ticket.

## 8. Verdict

**Ready to start.** Both dependencies are Done, the tables exist, and the source's shape was checked today. The open points can be settled during the work. The secrets, hosted migration and first real run are owner steps.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-16
- **Round:** 1

### Defects
- None

### Needs owner
1. The daily job cannot run until you (a) add the repository secrets `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (the hosted project's values), (b) apply this ticket's new migration to the hosted database, (c) confirm the catalog is imported there (the `variant` table has rows), and (d) merge `dev` into `main`, because GitHub runs schedules only from `main`. Will you do these, and may the work be built and merged into `dev` before they are done? Proposal: yes. Build and test now with a fake source and the CI database, and list the four steps in the pull request. Do them at the next release to `main`, and move SCRUM-25 to Done only after one real run on the hosted database has succeeded. Why you: needs the owner to add secrets and act outside the repository, and the criterion "a scheduled job runs daily" cannot be met without it.

### Auto-accepted
- Where does the job run? → A GitHub Actions workflow, triggered only by `schedule` (once a day at 21:30 UTC) and `workflow_dispatch`, never by a pull request or push. Its logs contain no secret values.
- May the manual trigger be used on top of the daily run, given D18's one sync a day? → Only for the first run or to retry a failed run.
- What happens when a secret is missing? → The run fails with a message naming the missing variables; it does not skip as a success.
- Which date does a price point get? → The UTC date of TCGCSV's `last-updated.txt`, not the run date.
- How does a TCGCSV finish name (`subTypeName`) match our variant finish, always within the variant's own product ID? → An exact name match first. Otherwise our `Normal` takes `Unlimited`, our `Holofoil` takes `Unlimited Holofoil`, and our `1st Edition` takes `1st Edition` or `1st Edition Holofoil`. A `1st Edition` variant never takes a `Normal`, `Holofoil`, `Unlimited` or `Unlimited Holofoil` row. Any other case gets no price and is counted as skipped. This replaces the wording of the proposal in section 3, row 7.
- How are failures logged? → Counts and failures in the job log, non-zero exit on any failure; other groups still load and stored prices are kept.
- How is the source called? → Server only, a custom User-Agent, about 100 ms between requests; automated tests use a fake fetch and never call TCGCSV.
- Is the TCGdex price fallback part of this ticket? → No. The sprint plan asks for one implementation.
- Is old price data pruned? → No. A row is added only when a price changes; retention is outside this ticket.

### Notes
- Finish names were rechecked on 2026-12-16 in the Base Set (Shadowless), Jungle, Neo Genesis and Gym Heroes groups. Base Set, Base Set 2 use `Normal` and `Holofoil`.
- A catalog `1st Edition` variant can carry the unlimited product ID (the fallback in `apps/web/src/lib/catalog/map.ts`), which is why it must never take a non-1st-Edition row.
- No story in the sprint plan covers the TCGdex price fallback that D18 and the constitution name. Decide later whether it needs a ticket.
- The database size figure (1 to 2 MB a day) is an unmeasured estimate. Check real growth after the first week of runs.
- `planning/tcgdane-backlog.csv` still lists C-01 as Backlog although Jira says Done.
- Jira's S2 dates (Dec 16 to 22) differ from the sprint plan (Dec 28 to Jan 8).

### Owner answers
(Left for the owner. Keep whatever is written here.)

- 2026-12-17, question 1: **Yes, Done after real run.** Build, test and merge into `dev` before the owner steps are done. SCRUM-25 stays In Testing until one real run on the hosted database has succeeded. The repository secrets `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` were added on 2026-12-16. Still with the owner: apply the new migration to the hosted database, confirm the catalog is imported there, merge `dev` into `main`.
