# SCRUM-36: H-07 Manual price override

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-36
- **Story ID:** H-07
- **Analyzed:** 2026-12-19
- **Verdict:** Ready to start

## 1. What the ticket asks for

A collector can type their own price on one holding, for example the local Vietnam price. That price is used instead of the market price for that holding, is visibly marked, counts in the portfolio total, and can be removed to go back to the market price.

## 2. User story analysis

- **Who:** a signed-in collector, especially in Vietnam. **What:** set a price on a holding. **Why:** the US market price does not match what the card is worth to them (PRD D15, US-3.6).
- **Format:** "As a user, I want to set my own price per holding." The benefit is only implied.

| Criterion | Pass / Partial / Fail | Reason |
|---|---|---|
| Independent | Pass | H-02 is Done |
| Negotiable | Pass | Where the field sits is open |
| Valuable | Pass | The only source of Vietnam local prices (D15) |
| Estimable | Pass | 5 points |
| Small | Pass | One page, no migration expected |
| Testable | Pass | Arithmetic with known inputs |

- **Main flow:** open `/portfolio/[id]`, edit a holding, type a price per unit in USD or VND, save; the value, gain/loss and total use it and the holding is marked. Empty the field and save to clear it.
- **Edge cases:** price 0; invalid text or too large; no exchange rate on the day it is set; variant with no market price; VND view of a USD override and the reverse; override with no cost; a holding changed meanwhile; adding the same card again.
- **Suggested rewrite (proposal):** "As a collector, I want to set my own price on a holding, so that my portfolio value reflects what the card is worth where I am."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | An override replaces the market price for that holding only | Clear | A price per unit, like the market price it replaces |
| 2 | It is marked in the UI | Ambiguous | Wording and place are open. Proposal: a "Manual price" mark with the price per unit |
| 3 | It can be cleared | Clear | Proposal: save the field empty |
| 4 | It feeds the portfolio total | Clear | Value = override x quantity |
| 5 | Missing: gain/loss | Clear (proposal) | Gain/loss uses the override as the current price |
| 6 | Missing: currency and conversion | Clear | D19 and constitution: both amounts and the entered currency, at the rate of the day it is set |
| 7 | Missing: limits and errors | Clear (proposal) | Same limits and messages style as cost per unit |
| 8 | Missing: signed out, unverified, not owner | Clear | Already handled by the edit action and row-level security |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| H-02 Add holding (SCRUM-31) | Jira, plan, CSV | Done | None |
| `holding.override_*` columns | schema v1 | Applied in migrations | None |
| H-03 Edit holding (SCRUM-32), H-05 value (SCRUM-34) | same page | Done, in `dev` | Build on them |

This ticket blocks SCRUM-38 (H-08 Filters, "has price override").

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Priority | Must | Must | Should (section 9) | Must; the plan says why (D15) |

PRD US-3.6 also mentions a "Has Price Override" filter; the plan puts it in H-08 (SCRUM-38), so it is out of scope here.

## 6. Technical approach and subtasks

1. Money rules in `apps/web/src/lib/portfolio/`: parse the price (reuse the cost rules), read the saved override with each holding, use it in value, gain/loss, total and the unpriced count. Vitest tests.
2. Edit action: save, keep unchanged, or clear the override, converted at today's rate; include the override in the "as shown" filters of edit and remove. Tests.
3. UI on `/portfolio/[id]`: two fields in the edit form, the mark and the price on the holding line. Tests.
4. Playwright tests from the test cases.

No migration: the columns, checks and grants exist. Size fits 5 points.

## 7. Risks and open questions

1. Which rate converts the override? The day it is set (D19). An unchanged override is not converted again.
2. Which currency view uses which amount? The saved amount in the shown currency, never re-converted.
3. Where is it edited? Proposal: the existing edit form.
4. A holding with an override and no market price? It has a value and is not counted as unpriced.

None of these blocks the start.

## 8. Verdict

**Ready to start.** The only dependency is Done, the storage exists, and D19 settles the money rules.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-19
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Where is the override edited and cleared? → In the existing edit form on `/portfolio/[id]`: an optional price per unit field and a USD/VND select, prefilled with the saved amount in its entered currency (with no override, empty and set to the shown currency). Saving with the field empty clears it (all three `override_*` columns null).
- How is it marked? → The holding line shows "Manual price" with the price per unit in the shown currency. A holding without an override looks as it does today.
- Which values are accepted? → The same as cost per unit: USD 0 to 1,000,000 with at most 2 decimals, VND a whole number from 0 to 25,000,000,000, no commas; 0 is a valid price; errors appear on the override field in the same style as the cost errors.
- Which rate converts it, and when? → The rate for the server's current UTC date (D19 nearest-date fallback). It is converted again only when the amount or currency changes. With no rate stored at all, a new or changed override is refused with a price-specific message; clearing it, and saving other fields with it unchanged, still work.
- How do value, total and gain/loss use it? → The line value is the saved override amount in the shown currency (`override_usd` or `override_vnd`, never re-converted) times quantity, replacing the market price. The total is the sum of those values plus the market-priced holdings as computed today. Gain/loss uses the override value as the current value, for holdings that have a cost. In VND with no rate for today, nothing is shown, as today.
- A holding with an override and no market price? → It has a value, counts in the total (and in gain/loss if it has a cost), and is not counted as unpriced.
- A holding changed meanwhile? → The override (currency and both amounts, or none) is added to the "as shown" filters of edit and remove, so a stale save or removal is refused with the existing messages.
- Adding the same card again? → Unchanged from H-02: a holding with an override is never a merge target, so a separate holding is created. Clearing an override does not merge holdings.
- Signed out, unverified, not the owner? → Handled as for any other edit (existing action and row-level security).

### Notes
- Section 5 cites PRD "section 9" for the Should priority; the MoSCoW table is in section 12.
- Rows 5 to 8 of section 3 are labelled "Missing" but marked "Clear"; they are gaps filled by the proposals above.
- The "Has Price Override" filter (PRD US-3.6) belongs to H-08 (SCRUM-38).
- No analytics event: PRD section 13 lists none for an override.
- Jira's S3 sprint dates (18 to 24 December) differ from the sprint plan's (11 to 22 January); this does not affect the ticket.

### Owner answers
(Left for the owner. Keep whatever is written here.)
