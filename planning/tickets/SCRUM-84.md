# SCRUM-84: [Prices] Reject implausible exchange rates before they are stored

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-84
- **Story ID:** No matching story (follow-up found in SCRUM-27, story P-03)
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for

The daily exchange rate job accepts any positive USD to VND number and never changes a stored rate, so one wrong value stays for good. A value outside a plausible range must be refused: the mirror host is tried, and if that fails too, the day is not stored and the run is reported as failed. Type: Improvement, priority Low, Sprint S2.

## 2. User story analysis

Technical hardening of the daily job, not a user story: it has no user-facing action of its own, so the user story format and INVEST check are skipped. Purpose: collectors never see VND values built on a wrong rate.

- **Main flow:** the job reads a day's file from the CDN; a rate inside the range is stored as today.
- **Edge cases:**
  - CDN value outside the range, mirror value inside: the mirror value is stored, the run succeeds.
  - Both hosts outside the range: nothing stored for that day, the run fails, other days are still stored.
  - One host outside the range, the other says the file does not exist: a failure, not a skipped day.
  - A value exactly on a bound is accepted.
  - A day that stays wrong at the source is retried and fails on every run until the source is fixed. Five such days in a row stop the run (existing rule), after newer days are already handled.
  - Rates already stored are not checked or changed (SCRUM-27 FR-007).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | A rate outside the chosen range is not stored (Jira, "Suggested") | Ambiguous | The range is not chosen; the ticket says the owner chooses it. Proposal: accept 20,000 to 35,000 VND per USD, bounds included. |
| 2 | The run is reported as failed (Jira, "Suggested") | Ambiguous | Reading with the "Proposed improvement" text: the run fails only when no host gives a usable value. Proposal: that reading. |
| 3 | The mirror host is tried for an out-of-range value (Jira, Proposed improvement) | Clear | Same path as other unusable files. |
| 4 | The failure names the date and the rejected value | Missing | Proposal: needed so the owner can tell a range rejection from an outage. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-27 (P-03, rate job) | Jira "Relates" | Done; code is in `apps/web/src/lib/fx/` | None |

Nothing is blocked by this ticket. No account, secret, migration or paid service is needed.

## 5. Conflicts between Jira, sprint plan and PRD

None found. The plan and CSV have no row for this follow-up (they list P-03 itself); PRD 8 and D19 say nothing about rate validation.

## 6. Technical approach and subtasks

Proposal:

1. In `apps/web/src/lib/fx/currency-api.ts`, add the two bounds as named constants and refuse a rate outside them in the `rateOn` read check, with a `SourceError` that names the date and value. The existing host loop then tries the mirror, and `ingest.ts` records a failure, so `ingest.ts` should need no change.
2. Vitest in `apps/web/tests/fx/`: each bound, values just outside, `1` and `2.6`, CDN bad with mirror good, both bad (nothing stored, failure recorded).
3. Update the FX description in `apps/web/CLAUDE.md` if it states what the job accepts.

No database change: the existing check (`usd_vnd > 0`) stays. No browser test is possible, since the job has no page.

Context for the range: the source's values were 24,804 on 2024-03-06, 26,419 on 2026-01-01 and 26,056 on 2026-12-18 (read from the source on 2026-12-18). 20,000 to 35,000 refuses `1`, `2.6` and a value off by a factor of ten.

## 7. Risks and open questions

1. Which range? The ticket says the owner chooses. Proposal: 20,000 to 35,000 VND per USD.

Risks: a range that is too narrow would make the run fail after a large real devaluation; the fix is changing two constants, and missed days are filled in by the next run. A wrong value inside the range (for example 30,000) is still accepted; a day-over-day jump check would be a separate ticket.

## 8. Verdict

**Ready to start.** No dependency is open. The only open choice is two constants, with a proposal that can be changed cheaply.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 2

### Defects
- None

### Needs owner
None

### Auto-accepted
- When is the run reported as failed? → Only when no host gives a usable rate for a day. If the CDN value is out of range and the mirror value is inside, the mirror value is stored and that day is not a failure.
- What happens when one host is out of range and the other has no file, or both are out of range? → The day is not stored and is recorded as a failure, not as skipped. Other days are still processed under the existing five-failures-in-a-row rule.
- What does the failure say? → A range rejection names the date and the rejected value. When both hosts fail, reporting the last host's error is enough (the existing host loop).
- Are rates already stored checked or changed? → No (SCRUM-27 FR-007).
- How is it tested? → Vitest in `apps/web/tests/fx/`: each bound, values just outside, `1` and `2.6`, CDN bad with mirror good, both bad. No database change and no browser test.

### Notes
- `currency-api.ts` keeps only the last host's error. If the CDN value is out of range and the mirror then fails for another reason (for example an HTTP error), the recorded reason is the mirror's and does not show the rejected value.
- The sample source values in section 6 were not re-checked in this review.

### Owner answers
- 2026-12-18, question 1 (accepted range): "yes, use 20,000 to 35,000 VND per USD". Bounds included.
