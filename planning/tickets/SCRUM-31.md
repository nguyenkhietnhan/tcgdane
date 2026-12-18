# SCRUM-31: H-02 Add holding

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-31
- **Story ID:** H-02
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for

A signed-in collector records a card they own: which portfolio, which variant, its condition, how many, the date they got it and, if they like, what each one cost. Adding the same thing again raises the quantity instead of making a second line. The cost is kept in both USD and VND at the purchase date's rate. The portfolio's total changes straight away.

## 2. User story analysis

- **Who:** a signed-in, email-verified collector. **What:** record what they own. **Why:** to track their collection and its worth (the "so that" is missing from the ticket).
- **Format:** partial, "As a user, I want to record what I own" has no benefit clause.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Both blockers are Done. |
| Negotiable | Pass | Screens are not fixed by the ticket. |
| Valuable | Pass | First way to put anything in a portfolio. |
| Estimable | Pass | Schema, rates and portfolios exist. |
| Small | Partial | 5 points is plausible; it includes the first holdings list and total. |
| Testable | Partial | "Portfolio total" is not defined by this ticket (see question 1). |

**Main flow** (PRD 4.3 "Flow (happy)"): open a card page, choose to add, pick portfolio, variant, condition, quantity, purchase date, optional cost, save; the item is in the portfolio and its total has changed.

**Edge cases:** signed out; unverified account; matching holding exists (merge); same card with another date or cost (new holding); double submit or two tabs; the portfolio was deleted meanwhile; graded or sealed variant (no condition); variant with no price; no FX rate stored; date before the first stored rate (6 March 2024); future date; VND selected; very large quantity or cost; merged quantity past the column's range; a card with no variants.

**Suggested rewrite (proposal):** "As a collector, I want to record the cards I own, with condition and what I paid, so that I can see what my collection is worth."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Choose portfolio, variant, condition, quantity and optional cost per unit (Jira, plan H-02) | Clear | Conditions are NM, LP, MP, HP, DMG (schema); only ungraded cards have one. |
| 2 | Merge only when variant, condition, purchase date and cost (amount and currency) match, else a new holding (D19) | Clear | "Match" is inside one portfolio. Proposal: compare the entered currency and the amount in that currency; two holdings with no cost match each other. |
| 3 | Purchase date can be chosen, defaults to today (D19) | Ambiguous | "Today" is the collector's own date, not UTC (schema comment on `purchase_date`). Proposal: no future dates. |
| 4 | Cost converted at that date's rate, nearest earlier, else nearest later; saved in USD and VND (D19) | Clear | `getUsdVndRate` already does this lookup. |
| 5 | Portfolio total updates immediately (Jira, PRD US-3.2) | Ambiguous | No total exists yet; H-05 (value and gain/loss) comes after this ticket. |
| 6 | The added item appears in the chosen portfolio (PRD US-3.2) | Missing | The ticket has no criterion for seeing holdings. |
| 7 | Signed-out and unverified collectors cannot save (A-03, A-01) | Missing | Reuse `SignInPrompt`; row-level security already refuses the write. |
| 8 | Input limits and messages for bad quantity, cost or date | Missing | Settle in the spec. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| H-01 Portfolio CRUD (SCRUM-30) | Jira link, plan | Done | None |
| P-04 Card price section (SCRUM-28) | Jira link, plan | Done | None; gives the card page to add from |
| P-03 FX rates (SCRUM-27) | implied | Done | Needed to convert a cost; code and table exist |
| `holding` table, policies, condition trigger | repo (`collector_data` migration) | Exists | No new table needed |
| A new migration on the hosted database, if merging is done by a database function | implied | Not applied | Does not block the start; the app must keep working without it (as `delete_portfolio` does) |
| `holding_added` analytics event (PRD 13) | definition-of-done item 5 | No analytics tool | Skipped, per the definition of done |

This ticket blocks SCRUM-32 (H-03), SCRUM-33 (H-04), SCRUM-34 (H-05) and SCRUM-36 (H-07).

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan and CSV agree on scope, 5 points, sprint S3 and dependencies H-01 and P-04. PRD US-3.2 also names "grade"; grade is part of the variant (PRD 8 data model, schema), so choosing a variant covers it.

## 6. Technical approach and subtasks

1. **Rules module** (`src/lib/portfolio/`): validate quantity, cost, currency and date; convert a cost both ways at the date's rate; decide whether two holdings match. Unit tests (constitution V).
2. **Atomic add** (new migration, `security invoker` function): lock the portfolio, find a matching holding, raise its quantity or insert. pgTAP tests, including another collector's portfolio and an unverified one. The app falls back to plain reads and writes on a database without the function.
3. **Server action:** check the user, check the variant belongs to the card, convert, save; report gone portfolio, refused and failed.
4. **Add form on the card page:** portfolio, variant, condition, quantity, purchase date, cost and its currency; signed-out prompt that returns to the card. The card page stays public and the session is read behind Suspense.
5. **Portfolio holdings and total** (proposal): a page per portfolio listing its holdings (card, variant, condition, quantity, purchase date, cost) and a total, reached from `/portfolio`.
6. **Docs and browser tests.**

Holdings with a manual price (H-07, not built) should not be merge targets (proposal), so a later override never spreads to newly added copies.

## 7. Risks and open questions

1. **What is the "portfolio total" before H-05?** Proposal: the market value, latest price × quantity summed, in the selected currency, with holdings without a price counting as zero (PRD 4.3) and the number of them stated in one line. Line values, gain/loss and percent stay with H-05; flags and banner stay with H-06.
2. **Where are holdings seen?** Proposal: a portfolio page with a plain list (subtask 5); H-05 extends it.
3. **Where is adding started?** Proposal: the card page only; the search-row button is H-04.
4. **Cost currency and empty rates:** proposal: the currency field defaults to the selected display currency; with no rate stored at all, a cost is refused with a message and a holding without a cost still saves.
5. **Limits:** proposal: quantity whole, 1 to 100,000; cost 0 or more, at most 2 decimals (VND whole), with a sensible upper bound; purchase date from 1996-01-01 to today.
6. **Risk:** hosted migrations are applied by hand, so the app must tolerate the function being absent.

## 8. Verdict

**Ready to start.** Both dependencies are Done, the data model exists and D19 settles the money rules. The open points are screen and limit choices with a clear default from the PRD flow, to be settled in the spec.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- What is the "portfolio total" before H-05? → Per portfolio, the sum of latest market price × quantity, shown in the selected display currency (USD market values converted at today's rate, as on the card page). "Latest price" follows the card page's source rule. A holding without a price counts as zero, and one line states how many holdings have no price. With VND selected and no rate stored, no VND total is shown and the page says so. The total is current as soon as a holding is saved. It reads all holdings (in pages), with no silent cut-off. Line values, gain/loss and percent stay with H-05; per-item missing-price flags and the banner stay with H-06.
- Where are holdings seen? → A page per portfolio, reached from `/portfolio`, private to its owner, with a plain list (card, variant, condition, quantity, purchase date, cost per unit in the selected currency from the stored amounts) and the total. An empty portfolio shows an empty state.
- Where is adding started? → The card page only. The search-row button and "Adding to" selector stay with H-04.
- Who can save? → Signed-out visitors get `SignInPrompt` that returns to the card. Unverified accounts cannot save and are told why. The card page stays public.
- What does "match" mean for merging? → Inside one portfolio: same variant, condition, purchase date, entered currency and amount in that currency. Two holdings with no cost match each other. A merge raises the quantity and keeps the stored USD and VND cost amounts.
- Are holdings with a manual price override merge targets? → No. A new addition never merges into a holding that has an override; it becomes a new holding. H-07 may revisit this.
- Which day is "today", and are future dates allowed? → The default is the collector's own local date, sent by the form. Future dates are refused; the server allows no date later than the current date in the furthest-ahead time zone (UTC+14).
- Cost currency and missing rates → The currency field defaults to the selected display currency. A purchase date without its own rate follows D19. With no rate stored at all, a holding with a cost is refused with a message, and a holding without a cost still saves.
- Input limits → Quantity is a whole number from 1 to 100,000, and a merge that would exceed 100,000 is refused with a message. Cost per unit is optional, 0 or more: USD at most 2 decimals and at most 1,000,000; VND whole and at most 25,000,000,000. Purchase date is from 1996-01-01 to today. Each invalid field gets its own message.
- How is the add made atomic, and what if the migration is not applied? → A `security invoker` database function in a new migration, with pgTAP tests. On a database without the function the app uses plain reads and writes; a concurrent double add may then create two holdings, which is accepted.

### Notes
- If the new migration is added, the owner has to apply it to the hosted database by hand. The ticket can be finished without that.
- The `holding_added` analytics event is skipped because there is no analytics tool (definition of done, item 5).
- US-3.3's "Gain/loss shows" is left to H-05.
- P-03 (SCRUM-27), checked live, is Done; it is an implied dependency and not a Jira link on SCRUM-31.

### Owner answers
(Left for the owner. Keep whatever is written here.)
