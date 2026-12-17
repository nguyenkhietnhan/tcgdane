# SCRUM-26: P-02 History snapshots and stale badge

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-26
- **Story ID:** P-02
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## Changes since last analysis

2026-12-17, verdict was Ready to start (unchanged). The 48-hour rule now counts from 20:00 UTC of the data date (section 3 criterion 3, section 7); added history thinning and late job starts.

## 1. What the ticket asks for

- Keep a price history for every variant, starting from the first day of the price job.
- On screen, say when a variant's price was last updated, mark it "stale" when it is more than 48 hours old, and say "insufficient data" when there is no price.

The history is already saved by P-01 (SCRUM-25). What is missing is the display.

## 2. User story analysis

- **Who / what / why:** a collector; see how fresh a price is; so they can trust it.
- **Format:** the role and goal are there ("As a user, I want to trust price freshness"); no separate "so that".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | P-01 is Done. |
| Negotiable | Pass | Wording and layout are open. |
| Valuable | Pass | Old prices shown as current would mislead. |
| Estimable | Pass | Data and page both exist. |
| Small | Pass | 3 points. |
| Testable | Partial | "Older than 48 hours" needs a rule, because the stored value is a date, not a time. |

- **Main flow:** open a card page, look at the Prices section, see for each variant its last updated date, a stale badge if old, or "insufficient data".
- **Edge cases:** variant never priced; graded or non-English variant (no price by design of P-01); price unchanged for weeks (not stale, because the check date still moves); job failing for days (stale); card with no variants; checks from two sources (use the newest); a data date later than the viewer's clock (not stale); failed read (existing error page).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | A daily snapshot per variant is stored from day one | Clear | Met by P-01: `price_point` adds a row on each price change and `price_check` holds the latest data date (`supabase/migrations/20261211043515_catalog_and_prices.sql`, `20261216171125_ingest_prices.sql`). Change-only storage was chosen in the schema (SCRUM-14) to keep rows small; a day without a new row means the same price. The job has run on the hosted database (GitHub Actions `Prices`, 2026-12-16 and 2026-12-17, both successful). |
| 2 | The UI shows "last updated" date | Ambiguous | Where and which date. Proposal: in the card page's Prices section, per variant, the source data date (`price_check.last_checked_on`), which the P-01 spec reserves for this ticket. |
| 3 | A "stale" badge shows if the price is older than 48 hours | Ambiguous | Proposal: age is counted from 20:00 UTC of the data date (TCGCSV publishes around then); stale when more than 48 hours have passed, judged at request time. The job is scheduled for 21:30 UTC but can start hours late (the 2026-12-16 run started 2026-12-17 01:50 UTC), so a margin is needed. Unit tests sit on this boundary. |
| 4 | Items without a price show "insufficient data" | Clear | "Item" read as a variant, since prices attach to variants (CLAUDE.md). UI text: "Insufficient data". |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-25 (P-01) | Jira link, plan, CSV | Done | None. |
| C-04 card page | implied (the only place an item is shown) | Built | None. |
| SCRUM-28 (P-04), SCRUM-29 (P-05), SCRUM-37 (D-01) | Jira link | Backlog | Blocked by this ticket. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Summary | "History snapshots and stale badge" | Plan story: "Price history snapshots and stale badge"; CSV matches Jira | 4.5 States: stale price badge [Inferred] | Same story, no change. |

Points (3), sprint (S2), priority (Must) and dependency (P-01) agree.

## 6. Technical approach and subtasks

No database change is expected: `price_check` is already public to read and can be embedded in the card query.

1. A pure freshness rule (none, fresh, stale, with the date) in `apps/web/src/lib/`, with unit tests at the 48-hour boundary.
2. `getCard` reads each variant's `price_check`; `mapCard` takes the newest date.
3. The Prices section of `CardDetail` lists each variant with "Last updated <date>", the "Stale" badge or "Insufficient data", replacing "Prices coming soon".
4. Tests: Vitest for the rule, mapping and view; update the card page regression spec that asserts "Prices coming soon"; Playwright tests with seeded price rows.

The price amount and chart stay with P-04 and search rows with P-05 (sprint plan). The size fits 3 points.

## 7. Risks and open questions

1. Where the date and badge appear before P-04 exists. Proposal: the card page's Prices section, without amounts.
2. The exact 48-hour rule for a date-only value. Proposal in section 3, criterion 3.
3. SCRUM-14 left thinning old history to this ticket. Proposal: none now (change-only rows); revisit if the database nears the 500 MB free limit.

Risk: the current time must be read at request time, not during a prerender (SCRUM-49).

## 8. Verdict

**Ready to start.** The only dependency is Done, the data exists, and both open questions have a simple answer that the sprint plan and P-01 spec support.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-17
- **Round:** 2

### Defects
None

### Needs owner
None

### Auto-accepted
- Where do the date and badge appear before P-04? → In the card page's Prices section, one line per variant (finish, language, grade), with no price amounts or chart. It replaces "Prices coming soon".
- Which date is "last updated"? → The source data date, `price_check.last_checked_on`, the newest across sources for the variant, shown as a date without a time, for example "Last updated Dec 16, 2026".
- When is a price "stale"? → When more than 48 hours have passed since 20:00 UTC of its data date, using the current time at request time (not at prerender). A "Stale" badge shows next to the date, and the date stays visible.
- When does "Insufficient data" show? → For a variant with no `price_check` row, including graded and non-English variants. A card with no variants keeps "This card has no variants." and shows "Insufficient data" in the Prices section.
- Is the daily snapshot criterion already met? → Yes, by P-01's change-only `price_point` rows plus `price_check`. No database change in this ticket.
- Should old price history be thinned? (SCRUM-14 spec and research leave this to P-02) → No thinning and no deletion in this ticket. The 2026-12-17 run added 9,283 rows for 29,415 priced variants; revisit only if database size nears the 500 MB free limit.
- How are the old placeholder tests handled? → Update `apps/web/tests/browse/CardDetail.test.tsx` and `SCRUM-24 TC-004` in `e2e/web/regression/card-detail/card-page.spec.ts` (it also asserts the section has no digits) to the new content, still asserting no price amounts or currency.

### Notes
- `price_check` keeps only the latest date, so a past day on which the job failed looks like an unchanged price (known limit, `specs/SCRUM-14-database-schema-v1/plan.md`). Section 3's "a day without a new row means the same price" does not hold for such days; this matters for P-04 charts, not for this ticket.
- One day of row counts is too little to estimate history growth.
- Round 1's defect (age counted from 00:00 UTC) is fixed in section 3, criterion 3.

### Owner answers
(Left for the owner. Keep whatever is written here.)
