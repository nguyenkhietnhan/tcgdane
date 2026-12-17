# SCRUM-29: P-05 Price and change in search rows

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-29
- **Story ID:** P-05
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## 1. What the ticket asks for

Each row in the search results (the panel under the top bar's search box, C-02) also shows the card's current price and how much it moved, as an amount and a percent: green for up, red for down. A card without price data shows a dash.

## 2. User story analysis

- **Who / what / why:** a user; see price and movement in search results; to judge a card without opening it (the "why" is implied, not written).
- **Format:** "As a user, I want to see price and movement in results." No "so that" clause.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | P-02 and C-02 are Done. |
| Negotiable | Pass | Says what, not how. |
| Valuable | Pass | US-2.1 asks for the market price in result rows (PRD 4.2). |
| Estimable | Pass | Data and formatting code exist (P-03, P-04). |
| Small | Pass | 3 points. |
| Testable | Partial | Change period and the variant behind a row are not stated. |

- **Main flow:** type a query, results appear, each row has price, change amount and change percent next to the existing name, set, number and rarity.
- **Edge cases:** card with several priced finishes; no variants or no price; history shorter than the change period; price unchanged; previous price 0; VND selected (with and without a rate); currency switched after a search; price read fails while the card search works.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Each row shows current price | Ambiguous | A card has several variants and prices attach to the variant (CLAUDE.md). Proposal: one variant per row, its finish shown. |
| 2 | Change in amount and percent | Ambiguous | No period (PRD section 15 says it is not shown, [Not verified]). Proposal: the last 1 day, as the chart's 1D range. |
| 3 | Green up, red down | Clear | Unchanged is not covered. Proposal: neutral, no colour. |
| 4 | Rows without data show a dash | Clear | Proposal: a price without a day of history shows the price and a dash for the change. |
| 5 | Selected currency | Missing | P-03: USD or VND, VND rounded to 1,000. |
| 6 | Price read failure | Missing | Proposal: results still show, with dashes. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| P-02 (SCRUM-26) history and stale badge | Jira link, CSV | Done | None |
| C-02 (SCRUM-22) text search | Jira link, CSV | Done | None |
| H-04 (SCRUM-33) add from search | Jira link | Backlog | Blocked by this ticket |
| P-03 (SCRUM-27) currency | implied | Done (merged, code present) | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found. PRD section 15 lists more row content (finish, "Qty: n", add button); "Qty" and the button belong to H-04.

## 6. Technical approach and subtasks

Proposal:

1. A pure function: from a card's variants with price checks and latest price points, pick the variant and give current price, 1-day earlier price and finish. Reuse `variantPrice` and `dailySeries` (`src/lib/browse/history.ts`). Vitest.
2. `GET /api/search` reads variants and only the newest few price points per variant for the returned cards, with no database migration, and returns the currency and today's VND rate (`getCurrency`, `getUsdVndRate`). A failed price read gives rows with dashes and is reported to Sentry. Vitest.
3. `SearchPanel` shows finish, price and change with `formatUsd` / `formatVnd`; up and down are also marked by sign or arrow, not by colour alone. Vitest.
4. Playwright tests with seeded prices (`e2e/web/helpers/browse-seed.ts`).

3 points looks right.

## 7. Risks and open questions

Risks: the price read adds time to search, which C-02 holds under 500 ms at p95; a row limit on the API must not cut price history (read few points per variant).

1. Which period is the change? Proposal: 1 day, ending on the last checked date.
2. Which variant does a row show? Proposal: the first priced one in the order Normal, Holofoil, Reverse Holofoil, then by name; English first.
3. A "Stale" badge in rows? Proposal: no, the criterion does not ask and the card page shows it.

All three can be settled during the work with the proposals above.

## 8. Verdict

**Ready to start.** Both dependencies are Done, and the open points have simple answers that fit the PRD and existing behaviour.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-17
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Change period → 1 day: the current price against the last price on or before the day before the variant's last checked date, from the same source (the chart's 1D range, `variantPrice` and `dailySeries`).
- Which variant a row shows → one variant per row, with its finish shown: the first that has a price, English before other languages, then finish in the order Normal, Holofoil, Reverse Holofoil, then others by name. A card with no priced variant shows dashes and no finish.
- Missing data → a card with no price shows a dash for the price and the change. A price with less than one day of history shows the price and a dash for the change.
- Unchanged price → amount and percent of zero, neutral colour, no arrow. Up and down are marked by a sign or arrow as well as green and red.
- Previous price 0 → show the amount and a dash for the percent.
- Selected currency → USD or VND at today's rate (as on the card page), VND rounded to the nearest 1,000 for display. Change and percent are computed from the USD prices, then the amount is converted; colour follows the USD change. Switching currency updates the rows at the latest on the next search.
- VND note and missing rate → in VND the search panel shows the existing note "Prices are US market values converted to Vietnamese dong." With no stored rate, rows show dashes for price and change, never USD amounts labelled as VND.
- Failed price or rate read → the results still show, with dashes, and the error is reported to Sentry without the query text.
- "Stale" badge in rows → no. The card page shows it.
- Search speed (C-02, under 500 ms at p95) → the price read must keep search under it. `npm run time:search` times only the `search_cards` database call, so also measure `GET /api/search` with prices and say which database was used.

### Notes
- Checked: the Jira criterion is unchanged, the issue has no comments, SCRUM-26 and SCRUM-22 are Done, and SCRUM-33 is Backlog.
- If the API limits price points per variant, the limit must not drop the chosen source's points when a variant has points from more than one source.
- The CSV still shows Backlog for stories that are finished (P-02, P-03, P-04, C-02). This does not affect this ticket.

### Owner answers
(Left for the owner. Keep whatever is written here.)
