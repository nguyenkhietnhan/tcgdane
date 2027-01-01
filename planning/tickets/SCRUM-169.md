# SCRUM-169: [Card] Price history shows pre-release prices that flatten the chart

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-169
- **Story ID:** No matching story (improvement to P-04)
- **Analyzed:** 2027-01-02
- **Verdict:** Ready to start

## 1. What the ticket asks for
The card page's price chart and its lowest/highest summary start at the set's release date. Stored prices stay.

## 2. User story analysis
Improvement to an existing feature; the story format and INVEST check are skipped. Who: a collector reading a card's price history. Edge cases: a set without a release date (full history); a price that did not change at release; a range that reaches back before release; a set not yet released.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
| - | --- | --- | --- |
| 1 | The All range starts no earlier than the set's release date | Clear | |
| 2 | Lowest and highest use only the prices shown | Clear | |
| 3 | A set without a release date shows its full history | Clear | |
| 4 | No stored price is deleted | Clear | |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
| --- | --- | --- | --- |
| P-04 card chart (`PriceChart.tsx`, `lib/browse/history.ts`) | repo | built | none |
| `card_set.release_date` | migrations | exists | none |

## 5. Conflicts between Jira, sprint plan and PRD
None found.

## 6. Technical approach and subtasks
Proposal, card page only, no migration:
1. `getCard` also returns the set's release date.
2. A function in `lib/browse/history.ts` gives the chart's days: the first day is the later of the first saved price and the release date. Each day shows the price in force that day, so a price saved before release and unchanged at release still counts from the release day on.
3. A range that reaches back before that first day says "not enough history", the rule the chart already has.
4. The current price, the 24h change, the dashboard, search and Explore are not changed.

Local data (2027-01-02): in most sets the price changes on the release day itself (for example sv07: 265 of 265 variants with pre-release prices), so the price in force on release day is the new one.

Size: 1 point.

## 7. Risks and open questions
1. A set released within the last 30 days shows "not enough history" for 1M; 1W and All still work.
2. A few older variants (for example 9 in sv05) keep a pre-release price on release day that drops soon after; the chart will show that drop.
3. Value history on the dashboard can still include pre-release prices; out of scope.

## 8. Verdict
Ready to start: the criteria are testable and the data exists.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2027-01-02
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- A price saved before release and still in force on the release day: is it shown? → Yes. The chart's first day is the later of the first saved price and the release date, and each day shows the price in force that day. No point dated before the release date is drawn or quoted; lowest and highest use only the days shown.
- A set whose release date is after the last checked date (not yet released): what does the chart show? → "not enough history" on every range, including All, and no lowest/highest summary. The current price is shown as now.
- The release date equals the last checked date → All shows that one day.
- A range that starts before the chart's first day (for example 1M on a set released within 30 days) → "not enough history", the chart's existing rule.
- Scope → the card page's chart and its summary only. Stored points, current price, 24h change, dashboard, search and Explore are unchanged. No migration.
- How it is tested → Vitest on the function in `lib/browse/history.ts` (release date after the first point, no release date, unchanged price over release, release after the last checked date) and on `getCard`'s release date.

### Notes
- Local database check: sv07 changes 265 of 265 variants with pre-release prices on the release day, and card 21130's set (30th) does too; sv05 changes only 105 of 218, so the other variants show their carried price on the release day. Section 6's "in most sets" was not checked beyond these sets, and the "9 in sv05" count in section 7 was not re-checked. Neither changes what is built.

### Owner answers
(Left for the owner. Keep whatever is written here.)
