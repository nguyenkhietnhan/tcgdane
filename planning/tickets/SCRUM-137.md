# SCRUM-137: UI-04 Explore: all cards with filters, sort, pages and grid or list

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-137
- **Story ID:** UI-04
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

A page listing every card, narrowed by name or number, set, rarity, price, ownership and manual price,
sorted and paged, shown as a grid or a list, fast, and usable on a phone.

## 2. User story analysis

As a collector, I want to browse all cards with filters so that I can find what I need. Valuable,
testable and independent after UI-03; 8 points is large but one screen: Pass.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Card grid with the filters, sort, result count, pages and a grid/list toggle | Clear | Sort options and page size are not listed; see section 6. |
| 2 | Works at 360px and 1440px; results under 1 second locally | Clear | Measured with the seeded catalog of 20,000 cards. |
| 3 | A Playwright test covers a filter and a page change | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-136 (tile and row) | Jira link | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found. PRD v4 section 3 lists the same filters; price range stays out and watchlist comes after launch.

## 6. Technical approach and subtasks

Proposals.
- Public page `/explore`; the filters, sort, view and page are in the address, set by an ordinary form, so
  a result can be linked and reloaded. Any filter change returns to page 1.
- Sort: newest set first (default), name, number, price high to low, price low to high (cards without a
  price last). 24 cards a page, as elsewhere. A page past the end is "not found", as elsewhere.
- "Name or number": every word typed must be in the card's name or number, ignoring case and accents.
- "Has price" and price sorting use the same printing the tile shows.
- "Owned or not owned" and "has manual price" read the signed-in collector's own holdings (all portfolios)
  under row-level security. A guest does not get these two filters; a line says to sign in for them.
- One query written in the app, run as a visitor; the collector's card ids are passed to it, so no
  migration or new grant is needed.
- The rarity list leaves out "None". VND shows the "converted values" note.
- Tests: Vitest for the parameter reading and the query builder; Playwright (filter, page change, list view,
  one-press add); timing on a seeded throwaway database; screenshots at 360px and 1440px.

## 7. Risks and open questions

1. (Settle during work) Speed of price sorting over the whole catalog.

## 8. Verdict

Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Page address and form → `/explore` is public; filters, sort, view and page are in the address, set by an ordinary form; changing a filter returns to page 1. An unknown filter, sort or view value falls back to its default.
- Filter controls → "name or number": every typed word must be in the card's name or number, ignoring case and accents; set and rarity: one choice each or "all" (rarity list without "None"); "has price": a checkbox; ownership: all / owned / not owned; "has manual price": a checkbox. Filters combine with AND.
- Sort options and page size → newest set first (default), name, number, price high to low, price low to high; cards without a price come last in both price sorts; every sort ends in a unique tie-break so no card repeats or goes missing between pages; 24 cards a page.
- No results and bad pages → a filter that matches nothing shows an empty state on page 1 with a way to clear the filters; an invalid page, or a page past the end (other than page 1), is "not found".
- Which price "has price" and price sorting use → the current price of the printing the tile shows (`cardOffer` in `lib/search/price.ts`).
- Ownership filters → from the signed-in collector's own holdings in all portfolios, read under row-level security. Owned: at least one holding of any printing of the card. Has manual price: at least one such holding has a manual price. A guest does not get these two filters, sees a line asking to sign in, and their values in the address are ignored.
- Grid and list → grid uses the card tile; list uses the list row, which shows the quantity owned (all printings, all portfolios) to a signed-in collector. Both keep the one-press add.
- Query and database → one query written in the app, run as a visitor, with the collector's card ids passed in; no migration or new grant. If the speed criterion cannot be met without an index or function, add it in a new migration.
- Currency → prices follow the chosen currency; in VND the page shows the "converted values" note.
- Tests and checks → Vitest for reading the parameters and building the query; Playwright for a filter, a page change, the list view and the one-press add; "under 1 second locally" timed on a throwaway database seeded with 20,000 cards, including price sorting; screenshots at 360px and 1440px.

### Notes
- Section 5 says "price range stays out". PRD v4 section 3 actually says "Price range stays free"; it is not in the Jira criteria, PRD v4 L3 or the UI-04 row of the local-first plan, so this ticket does not build it.
- PRD v4 and the local-first plan are still drafts; the Jira criteria cover the same filters.

### Owner answers
(Left for the owner. Keep whatever is written here.)
