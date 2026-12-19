# SCRUM-37: D-01 Dashboard value chart

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-37
- **Story ID:** D-01
- **Analyzed:** 2026-12-19
- **Verdict:** Ready to start

## 1. What the ticket asks for

A signed-in collector sees, at the top of their dashboard, what their cards are worth and how much they gained or lost, with a line chart of that value over 1 day, 7 days, 1, 3 and 6 months. The chart takes the cards owned now and prices them at each past day. A collector with no cards is told to search and add one, and a range without enough history says so.

## 2. User story analysis

- **Who:** a signed-in collector. **What:** see value over time. **Why:** to follow how the collection does (not stated in the ticket).
- **Format:** "As a user, I want to see value over time." No benefit.

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | H-05 and P-02 are Done |
| Negotiable | Pass | Layout and place are open |
| Valuable | Pass | PRD US-6.1 |
| Estimable | Pass | 5 points |
| Small | Pass | One block on one page |
| Testable | Partial | Where the dashboard is and the history rule are not said |

- **Main flow:** sign in, land on `/portfolio`, read total value and gain/loss, look at the chart, pick a range.
- **Edge cases:** no holdings; portfolios but all empty; no price on any or some holdings; manual price (H-07); no cost (no gain/loss); VND with no exchange rate; price history shorter than the range; days the price job missed (SCRUM-86); variants last checked on different dates; very many holdings; signed out; failed read.
- **Suggested rewrite (proposal):** "As a collector, I want to see my collection's total value over time, so that I know whether it is growing."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Total value and gain/loss at the top | Ambiguous | "Top" of which page, and one portfolio or all. No dashboard page exists; sign-in lands on `/portfolio` (SCRUM-19). Proposal: top of `/portfolio`, all portfolios together |
| 2 | Chart ranges 1D, 7D, 1M, 3M, 6M | Clear | Same day counts as the card chart: 1, 7, 30, 90, 180 |
| 3 | Current holdings against price snapshots | Ambiguous | Manual price, holdings without a price, and purchase date are not covered. Proposal in section 7 |
| 4 | Empty dashboard prompts to search and add a first card | Clear | PRD 4.1 also says "scan"; the scanner is out of the MVP |
| 5 | Not-enough-history state exists | Ambiguous | When is history too short for a whole collection? See section 7 |
| 6 | Missing: VND, rounding | Clear (proposal) | As H-05 and P-04: today's rate for every value; round only for display |
| 7 | Missing: signed out, other users' data, failed read | Clear | `/portfolio` already shows the sign-in prompt; row-level security; `error.tsx` |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| H-05 Portfolio value and gain/loss (SCRUM-34) | Jira, plan, CSV | Done | Reuse `portfolioValue` |
| P-02 History snapshots and stale badge (SCRUM-26) | Jira, plan, CSV | Done | Reuse the price history rules |
| H-07 Manual price (SCRUM-36) | code | Done | Overrides must count |
| SCRUM-44 (Q-01) | Jira | Backlog | Blocked by this ticket; it needs 1,000 items in under 2 seconds |

PRD section 13 lists `chart_range_selected`; there is no analytics tool, so the Definition of Done skips it.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Title | "Dashboard value chart" | plan story: "Portfolio value chart and dashboard"; CSV: same as Jira | n/a | Same story |
| Sprint S3 dates | 2026-12-18 to 12-24 | Jan 11-22 | n/a | No effect on the work |

Text, 5 points, S3, Must and dependencies agree. PRD US-6.2 and US-6.3 (most valuable, trending) are not part of D-01.

## 6. Technical approach and subtasks

1. Value series in `apps/web/src/lib/portfolio/`: from the holdings and each variant's price history, one total per day for 180 days, with the range and not-enough-history rules. Vitest tests (money calculations).
2. Read all holdings of the collector (all portfolios, paged) and the price points the chart needs (paged; per variant the last point before the window and the points inside it). No migration.
3. Dashboard block on `/portfolio`: total, gain/loss, chart with range picker, empty and not-enough-history states, a text summary of the chart. Tests.
4. Playwright tests from the test cases.

5 points looks right.

## 7. Risks and open questions

1. When does a range have "not enough history"? Proposal: when any holding priced from the market has no saved price on or before the range's first day, as on the card page (P-04). Risk: one newly listed card blanks the long ranges. Counting it as zero or back-filling its first price would draw a false rise or a made-up value.
2. Manual price in the chart? Proposal: its value on every day, so the last point equals the total at the top.
3. Holdings without a price? Proposal: zero, as in the total (H-05).
4. Days the price job missed? Proposal: break the line, as on the card page.
5. Where and which portfolios? Proposal: top of `/portfolio`, all portfolios.
6. Load time with many holdings: reads must be batched and paged; SCRUM-44 measures it.

None blocks the start.

## 8. Verdict

**Ready to start.** Dependencies are Done and the open points have simple answers that can be settled in the spec.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-19
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Where is the dashboard, and which portfolios count? → The top of `/portfolio` (which `apps/web/CLAUDE.md` says stands in for the dashboard), above the portfolio list, over all of the collector's portfolios together.
- What does "gain/loss" at the top compare? → Value against cost basis, not the change over the chosen range: the H-05 rule over all holdings that have both a cost and a value, with amount and percent (no percent when the basis is zero). It says so when it covers only some holdings, and is left out when none qualifies.
- Which holdings and dates make the chart? → Every holding owned now, at its current quantity, on every day of the range; purchase date is ignored. Ranges are 1D, 7D, 1M, 3M, 6M = 1, 7, 30, 90, 180 days back, both ends included, default 1M as on the card page.
- Which day ends the series when variants were last checked on different dates? → The newest last-checked date among the market-priced holdings (today's UTC date if there is none). A variant checked earlier keeps its last price, so the last point equals the total at the top.
- Which prices are used? → As on the card page: per variant, only the source checked most recently, and on each day the last saved price on or before that day.
- Manual price in the chart? → Its saved amount times quantity on every day of the range. It needs no price history.
- Holding with neither a market price nor a manual price? → Counts as zero on every day, as in the total, and does not by itself cause "not enough history".
- When is there "not enough history"? → For a range, when any market-priced holding without a manual price has no saved price on or before the range's first day. The chart area says "not enough history"; total and gain/loss still show. Also when the collector has holdings but none has a market or manual price.
- Days the price job missed? → Break the line on any day that is unchecked (card-page rule, SCRUM-86) for at least one market-priced holding, and say in the text summary how many days were not checked. The last day of the range is always drawn.
- VND? → Market values at today's rate on every day; manual prices and costs use their saved dong (D19). Sum first and round only for display (nearest 1,000). With no rate, show no amounts and say so.
- Empty dashboard? → When the collector has no holdings in any portfolio, the block shows a prompt to search and add a first card (no scan) in place of total and chart; the portfolio list stays.
- Accessibility → The chart has a text summary (first and last value, lowest, highest), and the range picker is a labelled radio group, as on the card page.
- Signed out, other users' data, failed read → The existing sign-in prompt on `/portfolio`; row-level security; a failed read goes to `error.tsx` and never shows a partial total.
- Many holdings → Reads are paged and batched so no total or series is silently short. A migration with a read function is allowed if plain queries cannot do this efficiently. The 1,000-item timing is measured in SCRUM-44.
- `chart_range_selected` event? → Not added; there is no analytics tool (`planning/definition-of-done.md`, item 5).

### Notes
- Section 4 says the plan and CSV show H-05 and P-02 as Done; both list them as Backlog. Jira shows SCRUM-34 and SCRUM-26 as Done, so the dependencies are met.
- Criterion 3's note points to section 7 for the purchase date, which section 7 does not cover; it is answered above.
- While the saved price history is short, the longer ranges will show "not enough history" for most collections. This is expected.
- Jira sprint S3 dates differ from the sprint plan; no effect on this ticket.

### Owner answers
(Left for the owner. Keep whatever is written here.)
