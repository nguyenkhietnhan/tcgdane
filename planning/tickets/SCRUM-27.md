# SCRUM-27: P-03 USD to VND and currency selector

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-27
- **Story ID:** P-03
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## 1. What the ticket asks for

- Save the USD to VND exchange rate every day, and keep past days so a later ticket can convert an amount at its purchase date.
- Let a visitor switch between USD and VND in the top bar, and remember a signed-in collector's choice on their profile.
- Show VND rounded to the nearest 1,000, with a note that prices are US market values converted.

## 2. User story analysis

- **Who:** a collector in Vietnam. **What:** prices in VND. **Why:** to read US market values in their own money.
- **Format:** "As a Vietnam user, I want prices in VND." has a role and a goal, no "so that".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Its one Jira blocker (SCRUM-16) is Done |
| Negotiable | Pass | The FX source and the selector's storage are open |
| Valuable | Partial | The amounts themselves appear with P-04 |
| Estimable | Pass | 5 points |
| Small | Pass | One table, one job, one selector, one formatter |
| Testable | Partial | See section 3 |

**Main flow:** the daily job saves the rate; a visitor picks VND in the top bar; the choice stays on the next pages and, for a verified collector, on the profile; the card page's Prices section shows the note.

**Edge cases:** signed out; signed in but unverified (the database refuses a profile write); profile and browser disagree; no rate stored yet; the rate source is down or returns a bad value; a date before the first stored rate; weekends or missed days; VND amounts under 500 (round to 0).

**Suggested rewrite (proposal):** "As a Vietnam user, I want to choose VND, so that I can read US market prices in my own money."

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | A daily FX rate is stored | Clear | Source not named (PRD 679: "a free FX API") |
| 2 | The selector switches USD and VND | Ambiguous | No price amount is on any page yet (plan: P-04 "shows market price per variant"). Proposal: P-03 delivers the choice, conversion, format and note; P-04 shows the amounts with them |
| 3 | The choice is saved on the profile | Ambiguous | Silent on signed-out and unverified visitors. Proposal: keep the choice in a browser cookie for everyone, and also on the profile for a verified collector; after sign-in the profile wins |
| 4 | Past daily rates are available | Ambiguous | How far back is not said. Proposal: backfill every day the free source has (from 2024-03-06); older dates use the nearest later rate (D19) |
| 5 | VND is rounded to the nearest 1,000 | Clear | Display only; stored values are not rounded |
| 6 | A note states prices are US market values converted | Ambiguous | Where and when. Proposal: in the card page's Prices section when VND is selected |
| 7 | Missing: the source fails or no rate exists | Missing | Proposal: keep the last rate and fail the job run; with no rate at all, VND amounts are not shown |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-16 F-04 app shell | Jira link, plan, CSV | Done | None |
| `profile.currency` column and policies | Repository (SCRUM-14, SCRUM-18) | Exists | Reused; no change needed |
| Daily job workflow (P-01) | Repository | Exists | The FX step can run beside it |
| Free FX source with VND and history | Implied | Checked 2026-12-17: `@fawazahmed0/currency-api` (CC0, no key) answers for 2024-03-06 onward; 2024-03-01 is 404 | None |
| New migration on the hosted database | Implied | Owner step | Blocks the job's first run in production, not the build |
| SCRUM-28 P-04, SCRUM-34 H-05 | Jira links | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan and CSV agree (S2, 5 points, F-04, Must).

## 6. Technical approach and subtasks

1. Migration `fx_rate` (date, USD to VND rate, source), public read, service-role write, with pgTAP tests.
2. FX adapter and job script (`npm run ingest:fx`): fill every missing day up to the latest published one; unit tests; a step in the `Prices` workflow.
3. Money library: D19 rate lookup, conversion, VND rounding and formatting, with unit tests.
4. Currency selector: cookie plus profile, in the top bar.
5. Note in the card page's Prices section; Playwright tests; docs.

Size: about 5 points, as estimated.

## 7. Risks and open questions

1. Should P-03 show price amounts? Proposal: no, P-04 does (plan).
2. Which FX source? Proposal: `@fawazahmed0/currency-api` with its `pages.dev` mirror as fallback, behind a small adapter.
3. Signed-out and unverified choice: cookie (see section 3, row 3).
4. Risk: a community-run source can stop. The adapter limits the change to one file.
5. Risk: the note and selector must keep working before the migration is applied to the hosted database.

## 8. Verdict

**Ready to start.** The blocker is Done, the columns it needs exist, and each open question has a low-risk default inside the plan and PRD.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-17
- **Round:** 1

### Defects
- None

### Needs owner
1. The daily FX rate can only be stored for real after you apply this ticket's new migration to the hosted database and merge `dev` into `main` (schedules run only from `main`). Will you do both, and may the work be built and merged into `dev` before that? Proposal: yes. Build and test against the CI database, list the steps in the pull request, and keep SCRUM-27 in In Testing until one real run on the hosted database has stored rates (as answered for SCRUM-25). Why you: you must act outside the repository, it is not done yet, and "a daily FX rate is stored" cannot be met in production without it.

### Auto-accepted
- Should P-03 show price amounts? → No. P-03 delivers the currency choice, rate storage and lookup, conversion, VND rounding and formatting (unit tested) and the note. P-04 shows the amounts using them.
- Which FX source? → `@fawazahmed0/currency-api` (CC0, no key), with its `pages.dev` mirror as fallback, behind a small adapter. Every stored rate records its `source`.
- Where is the choice saved for signed-out, unverified and verified visitors? → A browser cookie for everyone, and also `profile.currency` for a verified collector. After sign-in the profile value wins, including its default USD. Default with no cookie is USD.
- How far back do past rates go? → Backfill every day the source has, from 2024-03-06. A date before the first stored rate, or a missing day, is resolved by D19 (nearest earlier, else nearest later).
- Where is the "US market values converted" note? → In the card page's Prices section when VND is selected.
- What if the source fails or returns a bad value, or no rate exists? → Keep the last stored rate, store nothing invalid and fail the job run. With no rate at all, VND amounts are not shown. The selector, note and pages keep working, also before the migration is applied to the hosted database.
- How does the FX job run? → `npm run ingest:fx` as part of the `Prices` workflow, filling every missing day. A failure of the price step must not stop the FX step, and the reverse.

### Notes
- The selector already exists in `apps/web/src/components/shell/TopBar.tsx` with USD only. P-03 extends it.
- Implementation: there are already about 1,000 days since 2024-03-06, so reading the stored dates must page past Supabase's default 1,000-row limit. Some dates may be missing at the source (404) and should be skipped, not treated as a run failure.
- Jira shows sprint S2 as 2026-12-16 to 12-22, while the sprint plan says Dec 28 to Jan 8. This does not affect the ticket.
- Checked today: the Jira criteria match the report, SCRUM-16 is Done, no Jira comments, and the source answers for 2024-03-06 and today (2024-03-01 is 404).

### Owner answers
2026-12-17: "yes, as proposed" to question 1 and the auto-accepted defaults. The owner will apply the migration to the hosted database and merge `dev` into `main`; the work may be built and merged into `dev` before that; SCRUM-27 stays in In Testing until one real run on the hosted database has stored rates.
