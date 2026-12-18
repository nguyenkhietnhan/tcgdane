# SCRUM-32: H-03 Edit and remove holding

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-32
- **Story ID:** H-03
- **Analyzed:** 2026-12-19
- **Verdict:** Ready to start

## 1. What the ticket asks for

On a portfolio's page, a collector can change how many copies a holding has, its condition and what they paid per unit, or remove the holding. Removing asks for confirmation once. The portfolio total and holding count reflect the change.

## 2. User story analysis

- **Who:** a signed-in collector with a verified email. **What:** correct or remove a holding. **Why:** so the portfolio matches what they own (inferred from EP3; the ticket states no benefit).
- **Format:** not in "As a ..." form (acceptance criteria only).

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Needs only H-02, which is Done |
| Negotiable | Pass | Layout is open |
| Valuable | Pass | A wrong entry cannot be fixed today |
| Estimable | Pass | 2 points |
| Small | Pass | One page, two actions |
| Testable | Pass | Each criterion can be checked |

- **Main flow:** open `/portfolio/[id]`, choose Edit on a holding, change values, save; or choose Remove, confirm.
- **Edge cases:** invalid quantity or cost; cost cleared; cost in the other currency; no exchange rate stored; graded variant (no condition); holding already removed or changed elsewhere (another tab, or an add that merged into it); another collector's holding; signed out; unverified account; last holding removed (empty state).
- **Suggested rewrite (proposal):** "As a collector, I want to correct or remove a holding, so that my portfolio and its total match what I own."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Quantity can be edited | Clear | Same limits as adding: whole number 1 to 100,000 (SCRUM-31) |
| 2 | Condition can be edited | Clear | Ungraded cards only; database trigger enforces it |
| 3 | Cost can be edited | Clear | With D19: converted at the holding's purchase date's rate. A cost that was not changed must keep its saved USD and VND (D19: not re-converted) |
| 4 | Removal asks no more than one confirmation | Clear | Proposal: exactly one, inline, with Cancel |
| 5 | Totals update | Clear | The portfolio total on the page and the holding count on `/portfolio`. Line values and gain/loss are H-05 and do not exist yet |
| 6 | Missing: edit that makes two holdings identical | Ambiguous | D19 and H-02 speak about merging on add. Proposal: an edit never merges; both holdings stay |
| 7 | Missing: errors, signed out, not owner | Clear (proposal) | Follow SCRUM-31: field messages, sign-in prompt, "gone" message, row-level security |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| H-02 Add holding (SCRUM-31) | Jira link, plan, CSV | Done, merged into `dev` (PR #80) | None |
| Update and delete rights on `holding` | `supabase/migrations` | Exist for verified collectors | No migration needed |

This ticket blocks nothing in Jira.

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan and CSV agree on text, 2 points, sprint S3, Must and the dependency.

## 6. Technical approach and subtasks

1. Rules: reuse `parseHolding` limits and `convertCost` in `apps/web/src/lib/portfolio/`; keep the saved cost when amount and currency are unchanged. Read `cost_currency` with each holding so the form shows the amount as typed. Vitest tests.
2. Server actions for `/portfolio/[id]`: update and delete one holding as the signed-in user; report "gone" when no row matches; refresh `/portfolio` pages. Tests.
3. UI in `HoldingList`: per-holding Edit form and Remove with one confirmation. Tests.
4. Playwright tests from the test cases.

Manual price override columns (H-07) are left untouched. Size fits 2 points.

## 7. Risks and open questions

1. Should an edit merge with an identical holding? Proposal: no. Merging deletes a row the collector did not ask to remove.
2. Can the purchase date be edited? Proposal: no; the ticket lists quantity, condition and cost only.
3. Stale form: an add can raise the quantity while the edit form is open. Proposal: save only if the holding still has the values the form was opened with, otherwise say it changed and show the current values.

None of these blocks the start.

## 8. Verdict

**Ready to start.** The dependency is Done, the criteria are testable, and the open points have simple answers.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-19
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Should an edit merge holdings that become identical? → No. An edit never merges or deletes another holding; both stay. A later add merges as `add_holding` already does.
- Can the purchase date be edited? → No. Only quantity, condition and cost per unit are editable.
- How is an edited cost converted? → At the FX rate of the holding's purchase date (D19 fallback: nearest earlier, then nearest later). If amount and currency are unchanged, the saved USD, VND and currency are kept. Clearing the cost removes all three.
- What limits apply to edited values? → The same as adding: quantity a whole number from 1 to 100,000, the same cost limits, condition only for ungraded cards.
- What if the holding changed after the edit form was opened? → Save only if the holding still has the values the form was opened with; otherwise say it changed and show the current values.
- What if the holding changed after the remove confirmation was shown? → Same rule: remove only if the quantity, condition and cost are still those shown; otherwise say it changed and show the current values.
- How is removal confirmed? → Exactly one inline confirmation with Cancel.
- What do "totals" mean here? → The portfolio total on `/portfolio/[id]` and the holding count on `/portfolio`. Removing the last holding shows the empty state. Line values and gain/loss are left to H-05.
- Errors and access? → As in SCRUM-31: field messages, sign-in prompt when signed out, a verify-email message for an unverified account (not "gone"), a "gone" message when the holding no longer exists or is not the collector's, row-level security as the guard.

### Notes
- D19 mentions that editing the purchase date converts the cost again. H-03 does not include editing the date, so that case does not arise here.
- The manual price override columns belong to H-07 and are not changed by an edit.

### Owner answers
(Left for the owner. Keep whatever is written here.)
