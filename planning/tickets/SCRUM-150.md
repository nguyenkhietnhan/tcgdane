# SCRUM-150: [Prices] "24h change" can compare with a price from months ago when days were never checked

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-150
- **Story ID:** No matching story (bug found in SCRUM-138)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start

## 1. What the ticket asks for

Show a dash for "24h change" when the previous day was never checked, instead of comparing with a price saved long before. This applies on the card page, card tiles, list rows and search rows.

## 2. User story analysis

A bug, so no story format or INVEST check.

- Main flow: the latest checked day is D. The change compares D's price with the price of D-1 only when D-1 was checked.
- Edge cases: D-1 has its own saved point; D-1 is a recorded run with an unchanged price (change is zero, shown as now); D-1 is before the first recorded run; no run is recorded at all; no price reaching back to D-1.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | No 24h change (a dash) when the previous day was never checked | Clear | "Checked" as the chart defines it (`checkedDays`, SCRUM-86), which the ticket names |
| 2 | Card page, tiles, list rows and search rows follow the same rule | Clear | Actual result section |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-86 checked-day rule | Ticket | Done, in code | Reused |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

1. One function in `lib/browse/history.ts` gives the previous day's price, or none when that day is missing or unchecked. `rowPrice` (`lib/search/price.ts`) and `CardView` use it.
2. `lib/search/row-prices.ts` reads `price_run` for the chosen sources: the first recorded day and the days before each variant's last check. Today it reads none, so every day counts as checked there.
3. Vitest for the rule and the row offer.

## 7. Risks and open questions

1. A day before the first recorded run counts as checked, as on the chart, because nobody can tell. A database with a full backfill records from 2024-02-08.
2. A day whose run had a failure is not recorded, so its next day shows a dash, as the chart shows a gap there.

## 8. Verdict

Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-26
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Does a day before the source's first recorded run count as checked? → Yes, the same rule as the chart (`checkedDays`, SCRUM-86); when no run is recorded at all, every day counts as checked.
- Does the day after a run with a failure show a dash? → Yes. A failed run is not recorded, so the day counts as unchecked (unless a price was saved on it), and "24h change" shows a dash.
- How is it tested? → Vitest for the previous-day rule and for the card tile and row offer, with check and run data built in the test.

### Notes
- The reproduction no longer shows on the local database: `price_run` for `tcgcsv` now holds 1051 days, 2024-02-08 to 2026-12-24, and card 268 has points on Dec 22 to 24. Verify with tests, not with that card.
- `loadOffers` (`lib/search/row-prices.ts`) calls `cardOffer`, which calls `variantPrice` without runs; the runs must be passed through there for tiles, list rows and search rows.
- SCRUM-86 is not found in Jira (404); its rule is in the code (`checkedDays`, `price_run`), which is what this ticket relies on.

### Owner answers
(Left for the owner. Keep whatever is written here.)
