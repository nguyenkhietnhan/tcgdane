# SCRUM-15: F-03 Spike: price source decision (D18)

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-15
- **Story ID:** F-03
- **Analyzed:** 2026-12-11
- **Verdict:** Ready to start

## 1. What the ticket asks for

Find out where TCG Dane will get Pokémon prices, and write the decision down (PRD D18). The write-up must say what the source allows us to store and show, how often we can call it, whether it covers sealed and graded items, and what the free plan limits. If its terms do not fit, name a backup.

**Important finding:** the source the plan assumes is being shut down. Checked 2026-12-11:

- https://docs.pokemontcg.io/ says: "The Pokémon TCG API is deprecated. New account registrations are no longer available. Existing API keys will continue to function through March 1, 2027."
- The same page says the API still works without a key, with lower limits.
- We hold no key (PRD D14) and can no longer get one. The beta ends 2027-02-05 (plan section 0), under four weeks before March 1.

So the spike is less "confirm pokemontcg.io" and more "choose its replacement".

## 2. User story analysis

This is a **spike**, although Jira types it "Story" and it is worded "As the owner, I want...". It buys knowledge and ships nothing to users. The user story format and INVEST check are skipped.

- **Question to answer:** Which free price source do we build on, and what does it allow? Present.
- **Time box:** only implied by the 2 points (about 6 hours). Proposal: stop at 6 hours and decide with what is known.
- **Deliverable:** "a written decision". The location is not stated. Proposal: `planning/decisions/D18-price-source.md`, plus an updated D18 row in the PRD.

**Main steps**
1. List candidates: TCGdex, Scrydex, PriceCharting, TCGplayer, others.
2. Read each one's terms, limits and coverage.
3. Call the API of the front runners with a sample of cards.
4. Write the decision and the fallback.

**Edge cases**
- A source has no published terms on public display. Silence is not permission.
- A source covers prices but not the catalog, so card IDs must be matched across two sources.
- No free source has sealed or graded prices.
- No free source is acceptable at all.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Written decision on D18 | Ambiguous | No location, and "decision" could mean a recommendation or a final choice. Proposal: "One source is chosen and recorded in `planning/decisions/D18-price-source.md`." |
| 1b | Caching and display terms | Clear | Proposal: quote the terms with URL and date read, and answer yes, no or unstated for: store prices, keep history, show publicly. |
| 1c | Rate limits | Clear | Also state whether one daily run over the whole Pokémon catalog fits within them. |
| 1d | Sealed and graded coverage | Clear | Proposal: check a fixed sample, for example 3 sealed products and 3 graded cards. |
| 1e | Free-tier limits | Ambiguous | The source's free plan, or also Supabase and Vercel limits? Proposal: the source's only. |
| 2 | Fallback source named if terms are unsuitable | Ambiguous | "Unsuitable" is undefined. Proposal: always name a fallback, with unsuitable meaning storing history or public display is forbidden. |
| 3 | Source will still be available after launch | Missing | The planned source ends March 1, 2027. |
| 4 | Catalog source decided too | Missing | PRD 16 takes the catalog from pokemontcg.io, and C-01 is blocked by this spike. Replacing the price source affects the catalog. |
| 5 | Price fields and variant mapping confirmed with real responses | Missing | F-02 and P-01 need to know which finishes, currency and dates the source returns. History is built from daily snapshots, so check that a price and date come back per variant. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| No upstream stories | Plan, CSV | n/a | Nothing blocks the start. |
| pokemontcg.io API key | PRD D14, 16 | Cannot be obtained | Does not block the spike. Changes its likely outcome. |
| Provider terms pages | Implied | Scrydex terms not located. TCGdex terms not found | May block completion of 1b. Might need an email to the provider. |
| SCRUM-21 C-01 Pokemon catalog import (Sprint 1) | Jira link | Backlog | Blocked by this ticket. Sprint 1 starts 2026-12-14. |
| SCRUM-25 P-01 Price adapter (Sprint 2) | Jira link | Backlog | Blocked by this ticket. |
| SCRUM-46 P-06 Graded and sealed prices | Jira link | Backlog | Blocked by this ticket. |
| SCRUM-14 F-02 Database schema | Not linked | To Do | Not a recorded dependency. Better done after, so variant and price fields match the source. |

Repository: branch `tickets/SCRUM-15` exists locally and on GitHub with no commits beyond `main`.

## 5. Conflicts between Jira, sprint plan and PRD

Jira, the plan and the CSV agree on title, criteria, points (2), sprint and links. The conflicts are with outside facts and dates.

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Price source | "the free source" | pokemontcg.io, confirmed or changed by F-03 (section 0) | 16: starts with pokemontcg.io, "free with a key". D18: not chosen | Update PRD 16, plan section 0 and `CLAUDE.md` after the decision. |
| Sprint 0 end date | Ends 2026-12-14 00:00 (+07) | Dec 7-11 | n/a | Align one. By the plan, the sprint ends today. |
| D18 deadline | Sprint 0 | Sprint 0 | D18: before week 3. 16 "Still open": same | No action. Sprint 0 meets it. |

## 6. Technical approach and subtasks

Candidates, from a first look on 2026-12-11. This is not the decision.

| Source | Found | Still unknown |
|---|---|---|
| TCGdex (https://tcgdex.dev/markets-prices) | Describes itself as free and open source. Returns TCGplayer (USD) and Cardmarket (EUR) prices per card | Terms for storing and showing prices, rate limits, sealed and graded coverage |
| Scrydex (https://scrydex.com/pricing) | Official successor. Raw and graded prices. Starts at $29 a month, no free plan seen | Display and caching terms. Conflicts with D12 (free tiers only) |
| pokemontcg.io without a key | Works with lower limits | Limit numbers, and whether it stays up until March 2027. Not suitable as the main source |
| PriceCharting | Paid (PRD 16, unverified) | Not checked |

Proposal: evaluate TCGdex first.

| # | Subtask | Done when | About |
|---|---|---|---|
| 1 | Read terms and limits for TCGdex, Scrydex and one other | A comparison table with quotes, URLs and dates | 2 h |
| 2 | Call the front runner for a sample: new set, old set, holo, reverse holo, sealed, graded | Responses show which fields and variants exist, and gaps are listed | 2 h |
| 3 | Check that a daily full-catalog run is feasible | Request count and run time estimated against the limits | 0.5 h |
| 4 | Write the decision and fallback | The D18 file answers every criterion | 1 h |
| 5 | Update PRD D18 and 16, plan section 0, `CLAUDE.md`, `README.md` if the stack line changes | No document still presents pokemontcg.io as the plan (if replaced) | 0.5 h |

No product code or automated tests are needed. Keep any trial script out of `src/`.

Size: 2 points (about 6 hours) is reasonable but tight now that a replacement must be found.

## 7. Risks and open questions

1. **What if no free source clearly allows public display?** Options: pay about $29 a month (breaks D12), launch on a source whose terms are silent (legal risk, PRD 11), or ship without prices. This is the owner's call.
2. **Must the same source supply the catalog?** Proposal: yes if it can, to avoid matching card IDs between two sources.
3. **Are sealed and graded prices required for the choice?** Proposal: no. They are Should (PRD 12, P-06).
4. **Is a Cardmarket EUR price acceptable when TCGplayer has none?** Proposal: no. The markets are the US and Vietnam and prices are stored in USD.
5. **Where should the decision live?** Proposal: `planning/decisions/D18-price-source.md`.

Risks
- A community-run free API can change or disappear. The pluggable adapter and our own daily snapshots limit the damage.
- If this slips past the weekend, C-01 cannot start in Sprint 1 as planned.

## 8. Verdict

**Ready to start.** It has no unfinished dependencies, and the open questions are ones the spike exists to answer. Start now: the planned source is closed to new users, and C-01 in Sprint 1 waits on the answer.
