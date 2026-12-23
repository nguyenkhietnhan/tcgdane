# SCRUM-138: UI-05 Card page: printing tiles, price box and price chart

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-138
- **Story ID:** UI-05 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

Redo `/cards/[id]` in the new design: the card image and title, one tile per printing (name, language,
price), a price box for the chosen printing (price, 24h change, source, last updated, stale badge, add
button), and a chart of the history with ranges 1W, 1M, 3M and All that shows values on hover. A guest
who presses add is asked to sign in and comes back to the card.

## 2. User story analysis

- Who: a collector (also a guest). What: a card page with prices and history. Why: to decide whether to add it.
- Format: follows "As a ..., I want ..., so that ...".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Both blockers are Done. |
| Negotiable | Pass | Layout follows a measured reference. |
| Valuable | Pass | The page that leads to adding a card. |
| Estimable | Pass | 8 points; data and rules already exist. |
| Small | Partial | Page layout plus a new chart. |
| Testable | Pass | Visible behaviour. |

- Main flow: open a card, pick a printing tile, read the price box, change the chart range, hover or use the
  keyboard to read a day, press add, fill in the form.
- Edge cases: no image; no variants; a variant with no price (dash, "Insufficient data"); stale price; no VND
  rate; history shorter than the range; one saved point; unchecked days; guest; no portfolio; graded variant.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Image, title, printing tiles with prices | Clear | Reference section 3 "Printing tile". |
| 2 | Price box: price, 24h change, source, last updated, stale badge, add button | Clear | The change rule is the one card tiles use. "Add button" opening the existing form is a proposal. |
| 3 | Chart 1W, 1M, 3M, All with hover values, backfilled history | Ambiguous | Replaces today's 1D/7D/1M/3M/6M. Proposal: 1M stays the start; 1W, 1M, 3M say "not enough history" when the history is shorter; All starts at the first saved price. |
| 4 | Guest add asks to sign in and returns to the card | Clear | `?next=/cards/<id>`, as `SignInPrompt` does. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-129 price history backfill | Jira link | Done | None |
| SCRUM-136 card tile and add button | Jira link | Done | None |
| SCRUM-144 local acceptance run | Jira link | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Chart ranges | 1W, 1M, 3M, All | Local-first plan: the same | P-04 (v1): 1D, 7D, 1M, 3M, 6M | Follow the ticket, the newer redesign. The dashboard chart keeps its ranges. |

## 6. Technical approach and subtasks

Proposals.
- Keep the data query (`getCard`), add the source name and the all-time recorded run dates for "All".
- A client part holds the chosen printing: tiles, price box and chart follow it.
- The price box's primary button opens a dialog with the existing add form (portfolio, variant preset to the
  chosen printing, condition, quantity, date, cost). A guest gets a dialog with sign-in and create-account
  links that return to the card. No alert button (watchlist is out of this ticket).
- Chart: keep the hand-drawn SVG; pointer and arrow keys pick a day and show its date and price.
- Vitest for ranges, series and the rendered page; update the existing browser specs of the card page.
  No database migration.

## 7. Risks and open questions

1. (Settle during work) Existing card-page browser specs expect the old layout and need updating.

## 8. Verdict

Ready to start. Both blockers are Done and nothing open changes what gets built.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Chart ranges (Jira against the v1 card page's 1D, 7D, 1M, 3M, 6M) → The card page chart has 1W (7 days), 1M, 3M and All and follows the ticket. The dashboard portfolio chart keeps its ranges.
- Default range and short history → 1M is selected first. 1W, 1M and 3M show "not enough history" when the first saved price is later than the range's first day. All starts at the first saved price of the chosen printing. Unchecked days keep breaking the line (SCRUM-86), which for All needs every recorded run date.
- What "add button" does → The price box's primary button opens a dialog with the existing add form, with the variant preset to the chosen printing. A guest gets a dialog with sign-in and create-account links that return to `/cards/<id>`. No alert or watch button.
- 24h change → The same rule and format as the card tiles (`describeRowPrice`).
- Chart technique and hover values → Keep the hand-drawn SVG; pointer and arrow keys pick a day and show its date and price.
- How it is tested → Vitest for ranges, series and the rendered page; update the existing browser specs of the card page. No database migration.

### Notes
- Keep the current VND behaviour in the new layout: amounts at today's rate with the converted-values note, and no amounts, with a sentence saying so, when there is no rate (D19, apps/web CLAUDE.md).
- The "source" line should name the real source of the shown price (D18: TCGCSV, TCGplayer prices). The full credit and "prices are estimates" wording belongs to S-02.
- Section 5 calls the old ranges "P-04 (v1)" in the PRD column; P-04 is the sprint plan story, and the PRD itself mentions 1D to 6M.

### Owner answers
(Left for the owner. Keep whatever is written here.)
