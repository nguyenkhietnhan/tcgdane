# SCRUM-162: [Home] Precompute the latest price per card so Home and priced Explore load within 3 s

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-162
- **Story ID:** No matching story
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start

## 1. What the ticket asks for
Home ("Recommended cards") and `/explore` with the priced filter or a price sort work out the newest price of every printing on each request. On the host that takes 4.7 to 5.2 s, over the 3 s visitor limit, so the page shows an error. Keep the latest price ready to read so those pages load well under 3 s, with the same prices.

Comment 10272 (2026-12-26): the failure is not constant (likely warm data, unconfirmed), and the history backfill must keep the kept prices up to date too, not only the daily job.

## 2. User story analysis
This is a performance fix (type Improvement), not a new user capability, so no story format or INVEST check.

- **Purpose:** visitors and guests can open Home and priced Explore.
- **Main flow:** a price is written (daily job, backfill, data load) → the kept latest price changes with it → the Explore query reads the kept price for its filter and sort.
- **Edge cases:** a printing with no price check or no point for its newest source (no price, as today); two sources checked the same day (first by name, as today); an older backfill day must not replace a newer price; a corrected price for the same date; rows deleted (variant removed, price rows removed before a re-run of the backfill); the table must be filled when the migration is applied to a database that already has prices.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Home and `/explore?priced=1&sort=price-desc` load on the host without a database error, well under 3 s cold | Clear | Checking it on the host needs the owner to apply the migration and redeploy (manual). Locally it can be measured with `explain analyze`. |
| 2 | Prices shown, source and stale marking are unchanged | Clear | The shown price and date come from `loadOffers` (`lib/search/row-prices.ts`), which need not change. Only the filter and sort use the `PRICED` part of `lib/explore/query.ts`; it must pick the same printing and amount. |
| 3 | The daily Prices job keeps the precomputed data current | Clear | Also the backfill (comment 10272) and the data load of `planning/vibehost-deploy-steps.md` step 3.5. |
| 4 | `npm test`, `npm run db:test`, `npm run time:search` pass | Clear | |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-146 host deploy | ticket text | Done | none |
| SCRUM-159 same timeout on a local build | Jira link | Backlog | Not a blocker. Likely fixed by the same change. |
| Migration on the host database | `db/migrations` | owner's action | Blocks only the check of criterion 1 on the host |

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planned work | Sprint 5, High | No story for it in the sprint plan or CSV | none | Unplanned fix; no plan change needed |

## 6. Technical approach and subtasks
Proposal:

1. New migration: a table with one row per priced printing (variant, source, amount), with the access rules `access_coverage.test.sql` requires (`public_read`), filled from the existing data, and kept current by database triggers on `price_point` and `price_check`. Triggers cover every write path (daily job, backfill, data load, tests) without changing the job code.
2. Change `PRICED` in `apps/web/src/lib/explore/query.ts` to read that table. The printing order stays as it is.
3. pgTAP tests: the kept rows follow inserts, corrections, older days, a newer source and deletes; visitors can read and not write.
4. Measure before and after locally.

## 7. Risks and open questions
No open question blocks the work.

- **Deploy order:** the new query needs the new table. If the host rebuilds from `dev` before the owner runs `npm run db:migrate` against it, the priced paths error until they do. Those are the paths that already fail there (the ticket, and the 57014 errors in the comment), and the `main` app on Vercel is not touched. Note it in the pull request: apply the migration before the redeploy.
- The host data load (deploy step 3.5) copies the price tables; the triggers then fill the new table, which makes that load somewhat slower.
- Cold-cache time on the host cannot be measured from here.

## 8. Verdict
Ready to start. The criteria are testable, nothing unfinished blocks the work, and the only owner action (applying the migration on the host) comes after the code.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-26
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is the latest price kept ready? → A new table with one row per priced printing (variant, source, amount), filled by the new migration from existing data and kept current by database triggers on `price_point` and `price_check`. It picks the same source and point as today's `PRICED` query (newest check, then first source name; newest `effective_date` of that source; no point means no row). The printing order in `lib/explore/query.ts` stays unchanged.
- Who may read and write the new table? → Visitors and collectors read it (add it to `public_read`), neither can write it; it has row-level security, explicit grants including `service_role`, and follows variant deletion. It holds only prices that are already public.
- How is "same prices as before" tested? → pgTAP tests for inserts, corrections, older days, a newer source, a same-day tie, a source with no point and deletes, plus a local comparison of the old and new query results, and `explain analyze` timings before and after.
- How is the host handled? → The ticket delivers code, migration and tests with local evidence and does not touch the host. The pull request says: run `npm run db:migrate` against the host (deploy step 3.3) before redeploying. Criterion 1's check on the host is reported as still open for the owner and is not claimed as verified.
- Does this ticket close SCRUM-159? → No. It is related; leave its status unchanged.

### Notes
- Between a redeploy without the migration and the migration, Home's cards and priced Explore would fail every time. Today they fail only some of the time (comment 10272), so section 7's "already fail there" understates this.
- Running the migration on the host needs the external connection turned on again (deploy step 7 turns it off).
- For implementation: the data load of deploy step 3.5 deletes every `variant` (cascading to millions of `price_point` rows) and then restores with an empty `search_path`, so trigger functions must use schema-qualified names and deletes must stay cheap. The price jobs write as `service_role`, so the trigger needs rights to write the new table.
- Section 3 shortens criterion 3: Jira also says a new day's prices show up after the run. The proposed triggers cover it.

### Owner answers
(Left for the owner. Keep whatever is written here.)
