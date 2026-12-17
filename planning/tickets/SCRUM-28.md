# SCRUM-28: P-04 Item price section and chart

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-28
- **Story ID:** P-04
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## 1. What the ticket asks for

On the card page, show the current market price of each variant and a price history chart with the ranges 1D, 7D, 1M, 3M and 6M. A range without enough saved history says "not enough history" instead of drawing a chart. (SCRUM-28, plan P-04)

The card page already has a "Prices" section with one line per variant ("Last updated", "Stale", "Insufficient data", from P-02) and, for VND, the converted-values note (P-03). It shows no amounts and no chart.

## 2. User story analysis

- **Who:** a collector, signed in or not. **What:** price and history on the card page. **Why:** to judge what a card is worth and where it has been (implied; not written).
- **Format:** "As a user, I want price and history on the card page." No "so that".

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | All three blockers are Done. |
| Negotiable | Pass | Says what, not how. |
| Valuable | Pass | First place a price amount is visible. |
| Estimable | Pass | Data, currency and page exist. |
| Small | Pass | One page, 5 points. |
| Testable | Partial | "Too little history" is not defined (criterion 3). |

**Main flow:** open a card page, see each variant's price in the chosen currency, look at the chart of one variant, pick another range or variant.

**Edge cases:** variant with no price (graded, non-English, unmatched); card with no variants; card with several variants; stale price (the chart ends at the last checked date); price unchanged for weeks (flat line, not a gap); only one day of history; VND with no stored rate; failed read; history from more than one source.

**Suggested rewrite (proposal):** "As a collector, I want each variant's market price and its recent history on the card page, so that I can judge what the card is worth."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Shows market price per variant | Clear | In USD, or VND when chosen. |
| 2 | A chart with ranges 1D, 7D, 1M, 3M, 6M | Ambiguous | One chart with a variant choice, or one chart per variant? Proposal: one chart, a variant choice listing the variants that have a price, the first one selected. Ranges are 1, 7, 30, 90 and 180 days, ending on the variant's last checked date. Default range 1M. |
| 3 | A range with too little history shows "not enough history" | Ambiguous | Readings: (a) the history does not reach back to the start of the range; (b) fewer than two daily values. Proposal (a): the earliest saved price is on or before (end date minus the range's days). |
| M1 | VND conversion of price and history | Missing | Proposal: the price and every chart value are converted at one rate, today's rate with the D19 fallback, so the chart shape is the market's, not the exchange rate's. VND rounded to 1,000 for display. |
| M2 | VND with no stored rate | Missing | Proposal, following SCRUM-27: no amounts and no chart, a short message that VND prices are unavailable. |
| M3 | Variant with no price | Missing | Proposal: keeps "Insufficient data" (P-02); not offered in the chart. With no priced variant there is no chart. |
| M4 | Chart accessibility | Missing | PRD asks for screen reader labels on charts `[Inferred]`. Proposal: a text summary for the chart, range controls usable by keyboard with the selected one announced. |
| M5 | Analytics `chart_range_selected` | Clear | PRD section 13 lists it; skipped, no analytics tool exists (DoD item 5). |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-26 P-02 history and stale badge | Jira link, plan, CSV | Done | None |
| SCRUM-27 P-03 VND and currency selector | Jira link, plan, CSV | Done | None |
| SCRUM-24 C-04 card page | Jira link, plan, CSV | Done | None |
| SCRUM-31 H-02 Add holding | Jira link | Backlog | This ticket blocks it |

No migration or new account is needed: `price_point`, `price_check` and `fx_rate` exist and are publicly readable.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Sprint dates | S2 is 2026-12-16 to 12-22 | S2 is Dec 28 to Jan 8 | - | No effect on this ticket; owner may align them |

## 6. Technical approach and subtasks

Proposal, no new dependency and no database change:

1. Pure functions: pick a variant's source, current price, daily series per range from the change-only points, "enough history". Unit tests.
2. Extend `getCard` to read price points with each variant; get today's rate when the currency is VND.
3. Show amounts in the price lines using `lib/money.ts`. Unit tests.
4. A small SVG chart with range and variant controls as a client component (no chart library). Tests.
5. Update tests that assert no amounts (`CardDetail.test.tsx`, Playwright card page and P-02/P-03 specs), then add Playwright tests.

Size: 5 points looks right.

## 7. Risks and open questions

1. What counts as too little history? (criterion 3)
2. Which exchange rate converts past values in VND? (M1)
3. One chart with a variant choice, or one per variant? (criterion 2)

Risks: history started with the first price job run, so for months most long ranges will say "not enough history". `price_check` keeps only the latest date, so a day the job missed looks like an unchanged price (known limit).

## 8. Verdict

**Ready to start.** All blockers are Done, the data exists, and each open question has a simple answer that can be taken during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-17
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- One chart or one per variant? → One chart with a variant choice that lists only the variants with a price; the first in the page's variant order is selected.
- What are the ranges? → 1D, 7D, 1M, 3M, 6M are 1, 7, 30, 90 and 180 days, ending on the selected variant's last checked date. Default 1M.
- What is each day's value? → The last saved price on or before that day, so an unchanged price draws a flat line.
- What is "too little history"? → A range is drawn only if the variant's earliest saved price is dated on or before (end date minus the range's days). Otherwise it shows "not enough history" instead of a chart.
- Which price is "current", and which source? → Per variant, use one source only: the one with the newest `price_check.last_checked_on`, without naming a provider in the code (constitution IV). The current price is that source's latest saved price. A stale price is still shown, with the existing "Stale" badge.
- Which exchange rate converts the price and history in VND? → One rate for every value: today's, with the D19 fallback (`getUsdVndRate`). Round to 1,000 VND for display only.
- VND chosen and no rate stored, or the rate read fails? → No amounts and no chart, with a short message that VND prices are unavailable; dates, badges and the rest of the page still show. A failed rate read is also reported to Sentry. USD is unaffected.
- Reading the card or its prices fails? → The page throws to `error.tsx`, as the card read does now.
- Variant with no price? → It keeps "Insufficient data" and is not offered in the chart. With no priced variant there is no chart.
- Chart accessibility? → A text summary for the chart, and range and variant controls that work by keyboard and announce the selection.
- Analytics `chart_range_selected`? → Not added; there is no analytics tool yet (Definition of Done item 5).
- Existing tests that assert no amounts or charts? → Update them, since P-04 adds both.

### Notes
- Showing TCGplayer prices publicly has no explicit licence. The owner already recorded this as an accepted risk in D18; it must be settled before any paid plan.
- The price history is only days old, so most ranges will show "not enough history" at first. Tests need seeded history to cover a drawn chart.
- SCRUM-83 (saved prices of a cleared product ID) could leave wrong history on a few cards; it is not part of this ticket.
- Jira has SCRUM-28 in active sprint S2 but still in Backlog, and the S2 dates differ from the plan. Neither affects the work.

### Owner answers
(Left for the owner. Keep whatever is written here.)
