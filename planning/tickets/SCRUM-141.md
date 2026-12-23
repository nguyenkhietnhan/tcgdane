# SCRUM-141: UI-08 Collections table, holdings table and dashboard value chart

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-141
- **Story ID:** UI-08 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

Collections and holdings shown as tables with value and profit/loss, and the value chart on the dashboard.

## 2. User story analysis

- Who: a collector. What: see collections, holdings and value over time. Why: know how they are doing. Format: as a story.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Blockers are done. |
| Negotiable | Pass | Table layout is open. |
| Valuable | Pass | Core of the product. |
| Estimable | Pass | 5 points. |
| Small | Pass | Two pages. |
| Testable | Pass | Visible behaviour. |

- Main flow: open Portfolio, read the chart and table, open a collection, edit or remove a holding.
- Edge cases: an empty collection, no price, no cost, no VND rate, deleting "Main".

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Collections table with items, value, profit/loss; create, rename, delete; "Main" stays | Clear | "Items" counts holdings, as today (proposal). |
| 2 | Holdings table with edit and remove; value chart; USD or VND everywhere | Clear | Edit, remove and the chart exist. |
| 3 | A missing price shows a dash and is left out of profit/loss, with a note | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-125 data access | Jira link | Done | None |
| SCRUM-136 card tile | Jira link | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Proposals: keep the actions and value rules; add per-collection figures; render both lists as tables that stack on a phone.

## 7. Risks and open questions

None that changes what is built.

## 8. Verdict

Ready to start.
