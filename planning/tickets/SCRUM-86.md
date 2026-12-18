# SCRUM-86: [Card page] Price chart should not show days the price job missed as unchanged

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-86
- **Story ID:** No matching story (follow-up to P-04, SCRUM-28)
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## Changes since last analysis

Previous (2026-12-18): Not ready. The owner answered question 1 with (a), a break in the line on missed days. The auto-accepted lines of section 9 settle the other questions. No ticket edits or new comments.

## 1. What the ticket asks for

The price chart on a card page draws a level line over days when the daily price job did not run, so a collector cannot tell "price unchanged" from "nobody checked". The ticket asks the owner to decide whether to show those days, and if so, to stop the chart drawing them as checked prices.

## 2. User story analysis

- **Who:** a collector reading the card page. **What:** a chart that shows only checked prices. **Why:** to trust it.
- **Format:** not a user story; it is an Improvement with a decision inside it.
- **INVEST:**

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | SCRUM-28 is Done. |
| Negotiable | Pass | Gap, note or nothing are all open. |
| Valuable | Partial | Visible only after a missed run (ticket priority Low). |
| Estimable | Pass | With a gap chosen, about 1 to 2 points. No points set. |
| Small | Pass | Any option fits in one ticket. |
| Testable | Pass | Seeded run dates give a pass or fail result. |

- **Main flow (if a gap is chosen):** after a whole run with no failure at all (every price group loaded, data date unchanged, every batch written, at least one variant priced), the price job records the data date for the source; the card page reads those dates; the chart breaks the line on days that were not recorded and says so in its text summary.
- **Edge cases:** days before recording starts (unknown, not missed); a source that publishes no new data on a day (the job stores the source's data date, not the run date, `apps/web/scripts/ingest-prices.ts`, `ingest_prices`); a run that fails part way, including a price group that does not load or a fetch that runs out of time (nothing is recorded); a variant missing from the source on a day the job did run; a gap at the start or whole length of a range (the 1D range can be entirely missed); a later run for an older date.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The owner has decided whether missed days are shown | Clear | Owner answer: (a), shown as a break in the line. |
| 2 | If so, the chart does not draw them as checked prices | Clear | Owner answer: break the line. |
| 3 | What days before the change look like | Missing (settled in section 9) | `price_check` keeps only the latest date, so past missed days cannot be read from the database. |
| 4 | Text summary for screen readers mentions gaps | Missing (settled by the owner answer and section 9) | PRD section on accessibility asks for screen reader labels on charts [Inferred]; the chart's SVG is hidden and the summary is its only text. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-28 price chart | Jira link | Done | None |
| Owner decision (gap, note or nothing) | Ticket | Answered: (a) | None |
| Applying a new migration to the hosted database (only with a schema change) | `CLAUDE.md`, `.github/workflows/prices.yml` | Owner action, after the merge | Blocks neither: the code must keep working without the migration (section 9) |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planning | In sprint S2, no points | No story for it | Nothing on missed days | Expected for a follow-up ticket; no change needed. |

`specs/SCRUM-28-item-price-chart/spec.md` requires unchanged days to draw level with no gap. A gap for missed days does not contradict it, since those are different days.

## 6. Technical approach and subtasks

The owner chose a gap; the subtasks are a proposal:

1. Migration: table `price_run (source, data_date)`, public read, with revoke, grants, row-level security and policy; add it to `public_read` in `access_coverage.test.sql`; a separate database function (service role only) records (source, data date), called by the job once after the whole run and only if the run had no failure at all. `ingest_prices` does not record it, because it runs once per batch. pgTAP and Vitest tests.
2. `history.ts`: `dailySeries` marks days after the first recorded run date that are not recorded. Days before it are drawn as today. Vitest tests.
3. `card.ts` and `PriceChart.tsx`: read the dates, break the line, mention missed days in the summary. Playwright test with seeded dates.
4. Owner applies the migration to the hosted database after the merge (manual task).

Size: about 1 to 2 points for a gap; well under 1 for a note only.

## 7. Risks and open questions

No open questions. Search result rows, which also use `dailySeries`, do not change. Risks: days before recording starts still draw level; one record per source cannot show a single variant the source left out; gaps appear on the live site only after the owner applies the migration.

## 8. Verdict

**Ready to start.** The owner chose (a), and section 9 settles the remaining points.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 3

### Defects
None

### Needs owner
None

### Auto-accepted
- Must the migration be applied to the hosted database before the pull request is merged into `dev`? → No. The card page and the price job must keep working on a database without the migration: the chart draws as it does today, and only the "does not exist" error for the new table or function is tolerated (other read errors still show the error page). The owner applies the migration afterwards; the pull request and the ticket list it as a manual task.
- When does a date count as checked? → The job records (source, data date) once, after the whole run, and only if the run had no failure at all: every price group loaded, the data date did not change, every batch was written and at least one variant was priced. For the chart, a day also counts as checked if the variant has a saved price point on it, and the range's end date (the variant's last checked date) always counts as checked.
- How do days before recording starts look? → As today (level line, no gap): whether they were checked is unknown. Only unrecorded days after the source's first recorded date are gaps.
- How does a gap look and read? → The line breaks over missed days (a single checked day between gaps still shows, as a dot), and the text summary adds how many days in the range were not checked. Nothing is added when the range has no missed day. Lowest and highest use checked days only. If the range's first day was missed, the summary starts at the first checked day.
- Do search result rows change? → No. They also use `dailySeries` (`apps/web/src/lib/search/price.ts`, one-day change); the gap marking applies to the card page chart only.
- How is it tested? → Vitest for the series, the summary and the recording rule (a run with a failed group or batch records nothing), pgTAP for the new table, its function and access rules, one Playwright test with seeded dates.
- How does the Playwright test keep its recorded dates from changing other charts? → Recorded dates are shared by every variant of a source, and tests run in parallel on one database. The test seeds its price check, price points and recorded dates under its own unique source name (never `tcgcsv`) and deletes its recorded dates afterwards; the new table's `service_role` grants allow that delete.

### Notes
- Through the REST API a missing table or function is reported with PostgREST's own codes (`PGRST205`, `PGRST202`), not the Postgres ones; the "does not exist" tolerance has to match those.
- Section 6, subtask 2, is shorter than the rule: the auto-accepted line "When does a date count as checked?" also counts saved price points and the range's end date.
- Section 2 says the 1D range can be entirely missed. It cannot: a range ends on the variant's last checked date, so only its first day can be a gap.
- Section 3 says past missed days cannot be read from the database. A data date with no `price_point` for any variant of a source is probably a missed day, but that is a guess, so past gaps are not inferred.
- A data date the source never published is also unrecorded, so it shows as not checked.
- One record per source cannot show a single variant that the source left out on a day the job ran; it still draws level.
- With the "no failure at all" rule, a group that failed every day would leave every day unrecorded.

### Owner answers
(Left for the owner. Keep whatever is written here.)

- 2026-12-18, question 1: **(a)**. Break the line on missed days and say so in the chart's text summary.
