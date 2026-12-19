# SCRUM-34: H-05 Portfolio value and gain/loss

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-34
- **Story ID:** H-05
- **Analyzed:** 2026-12-19
- **Verdict:** Ready to start

## 1. What the ticket asks for

On a portfolio's page, a collector sees what each holding is worth, what the whole portfolio is worth, and how much they gained or lost against what they paid, in money and percent. Gain/loss appears only where a cost was recorded.

## 2. User story analysis

- **Who:** a signed-in collector with a portfolio. **What:** see worth and profit. **Why:** to judge their purchases (PRD persona "Investor / flipper").
- **Format:** "As an investor, I want to see worth and profit." The benefit is not stated.

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | H-02 and P-03 are Done |
| Negotiable | Pass | Layout is open |
| Valuable | Pass | The main point of a portfolio tracker |
| Estimable | Pass | 5 points |
| Small | Pass | One page |
| Testable | Pass | Arithmetic with known inputs |

- **Main flow:** open `/portfolio/[id]`; read each holding's value and gain/loss, and the portfolio's total value and gain/loss, in USD or VND.
- **Edge cases:** no cost; cost 0 (no percent); no price (H-06 flags it); some holdings with cost and some without; loss; zero difference; VND with no exchange rate; cost typed in the other currency; large quantities and many small prices (rounding); empty portfolio.
- **Suggested rewrite (proposal):** "As an investor, I want to see each holding's and the whole portfolio's value and gain or loss, so that I know whether my purchases paid off."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Line value = unit price x quantity | Clear | Unit price is the variant's latest market price (PRD 4.3). The override is H-07 |
| 2 | Portfolio value = sum | Clear | `marketTotal` already does it (SCRUM-31); a holding without a price counts as zero (PRD 4.3) |
| 3 | Gain/loss = value minus cost basis, amount and percent | Ambiguous | Cost basis = cost per unit x quantity (PRD 4.3). Percent = gain/loss / cost basis. Unclear for a portfolio where only some holdings have a cost: proposal, compare only those holdings |
| 4 | Shown only where cost exists | Ambiguous | A holding with a cost but no price would read as a 100% loss. Proposal: no gain/loss for it, and leave it out of the portfolio gain/loss |
| 5 | Missing: VND | Clear (proposal) | Value at today's rate; cost is the saved VND, never re-converted (D19) |
| 6 | Missing: rounding | Clear (proposal) | Compute in exact amounts, round only for display (VND to 1,000) |
| 7 | Missing: empty, signed out, not owner | Clear | Already handled by the page (SCRUM-31) |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| H-02 Add holding (SCRUM-31) | Jira, plan, CSV | Done | None |
| P-03 USD to VND (SCRUM-27) | Jira, plan, CSV | Done | None |
| H-03 Edit holding (SCRUM-32) | same page | Done, in `dev` | Build on its `HoldingItems` |

This ticket blocks SCRUM-35 (H-06), SCRUM-37 (D-01), SCRUM-38 (H-08), SCRUM-40 (H-10) and SCRUM-41 (H-11).

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Gain/loss formula | value minus cost basis | same | value minus (cost basis x quantity), "cost basis" meaning per unit [Inferred] | Same thing: cost per unit x quantity |

Jira, plan and CSV agree on text, 5 points, S3, Must and dependencies.

## 6. Technical approach and subtasks

1. Money rules in `apps/web/src/lib/portfolio/`: line value, line gain/loss and portfolio summary (value, cost basis, gain/loss, percent) in the chosen currency. Vitest tests (constitution: money calculations need unit tests).
2. Signed money and percent formatting in `apps/web/src/lib/money.ts`, with VND rounding symmetric for losses. Tests.
3. UI: summary on `/portfolio/[id]` (`HoldingList`), line value and gain/loss per holding (`HoldingItems`). Gain or loss is shown by sign, not by colour alone. Tests.
4. Playwright tests from the test cases.

No migration. No new data is read: price, quantity, saved cost and today's rate are already on the page. Size fits 5 points or less.

## 7. Risks and open questions

1. Which holdings count in the portfolio gain/loss? Proposal: those with both a cost and a price; say how many when it is not all of them.
2. A holding with a cost but no price? Proposal: value unavailable, no gain/loss.
3. Should `/portfolio` show a value per portfolio? Proposal: no; the story is the portfolio view, and dashboard totals are D-01 (SCRUM-37).

None of these blocks the start.

## 8. Verdict

**Ready to start.** Dependencies are Done, the formulas are given, and the open points have simple answers.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-19
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Which price values a holding? → The variant's latest market price, as `listHoldings` already reads it. The manual override is left to H-07 (SCRUM-36).
- Which holdings count in the portfolio gain/loss and percent? → Only those with both a cost and a price. Gain/loss = their value minus their cost basis; percent = that gain/loss / their cost basis. When not every holding is included, the page says how many are. When none is included, no portfolio gain/loss is shown. The total value still covers all holdings, unpriced ones as zero.
- A holding with a cost but no price? → Its line value shows as unavailable (a dash), with no gain/loss; it adds zero to the portfolio value. The flag and banner stay with H-06.
- A holding with a price but no cost? → Line value shown, no gain/loss.
- Cost basis of 0? → Show the gain/loss amount, no percent. The same applies to a portfolio whose included cost basis totals 0.
- Cost basis in each currency? → Saved cost per unit in the shown currency (`cost_usd` or `cost_vnd`) x quantity, never re-converted (D19). Value in VND uses today's rate. Gain/loss and percent may therefore differ between USD and VND.
- VND with no usable exchange rate? → No line values, total value or gain/loss; keep the existing "total is unavailable" message. Saved costs still show.
- Rounding? → Compute from exact amounts and round only for display (VND to the nearest 1,000, halves rounded away from zero so losses mirror gains). Percent shows 2 decimals.
- How is gain or loss shown? → Signed amount and percent (`+` gain, `-` loss, no sign for zero); never by colour alone.
- Does `/portfolio` (the list of portfolios) show values? → No. This ticket changes `/portfolio/[id]` only.

### Notes
- Jira shows sprint S3 as 2026-12-18 to 2026-12-24, while the sprint plan says Jan 11-22. This does not affect the ticket's work.

### Owner answers
(Left for the owner. Keep whatever is written here.)
