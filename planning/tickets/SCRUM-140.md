# SCRUM-140: UI-07 Home

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-140
- **Story ID:** UI-07 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

A useful home page: a greeting, a large search box, popular chips and a grid of recommended cards. A signed-in
collector also sees total value and profit/loss.

## 2. User story analysis

- Who: a visitor or collector. What: start searching or see totals. Why: get going at once. Format: as a story.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Card tile (SCRUM-136) and Explore are on dev. |
| Negotiable | Pass | Contents of "popular" and "recommended" are open. |
| Valuable | Pass | The first page seen. |
| Estimable | Pass | 5 points. |
| Small | Pass | One page. |
| Testable | Pass | Visible behaviour. |

- Main flow: open Home, search or pick a chip, or open a recommended card.
- Edge cases: no priced cards, an empty collection, no VND rate, a failed read.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Greeting, large search, popular chips, recommended grid | Ambiguous | "Popular" and "recommended" have no data source. Proposal: a fixed list of names; the highest-priced cards. |
| 2 | Signed-in totals; guest without them | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-136 card tile | Jira link | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The reference's collections table and category tabs are not asked for.

## 6. Technical approach and subtasks

Proposals: the search box is a plain form to Explore; chips link to Explore; totals reuse the portfolio
dashboard's rules; the grid reuses the Explore query. Vitest; update browser specs that expect the old heading.

## 7. Risks and open questions

1. (Settle during work) No usage data exists, so "popular" is a fixed list.

## 8. Verdict

Ready to start.
